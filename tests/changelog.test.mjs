import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  has,
  inline,
  label,
  parseChangelog,
} from "../app/[product]/changelog/releases.ts";
import { rss } from "../app/[product]/changelog.xml/feed.ts";

for (const product of ["ask", "ai", "diffuse"])
  test(`${product}'s changelog parses and has a release`, () => {
    const releases = parseChangelog(
      readFileSync(`app/${product}/changelog/changelog.md`, "utf8"),
    );
    assert.ok(releases.some((release) => release.date));
  });

test("two clients' sections, kept apart in the file, run by date", () => {
  const entry = (heading) => `## ${heading}\n\nTitle\n### New\n- One.\n`;
  const releases = parseChangelog(
    entry("go/v0.1.1 · 2027-01-04") +
      entry("ts/v0.1.2 · 2027-01-09") +
      entry("ts/v0.1.1 · 2027-01-04"),
  );
  assert.deepEqual(
    releases.map((release) => release.version),
    ["ts/v0.1.2", "go/v0.1.1", "ts/v0.1.1"],
  );
});

test("releases of the same day run from the highest version down", () => {
  const entry = (tag) => `## ${tag} · 2027-01-04\n\nTitle\n### New\n- One.\n`;
  const releases = parseChangelog(
    [
      "go/v0.1.2",
      "go/v0.1.1",
      "ts/v0.1.10",
      "ts/v0.1.2",
      "ts/v0.1.1-rc.1",
      "ts/v0.1.1",
    ]
      .map(entry)
      .join(""),
  );
  assert.deepEqual(
    releases.map((release) => release.version),
    [
      "ts/v0.1.10",
      "go/v0.1.2",
      "ts/v0.1.2",
      "go/v0.1.1",
      "ts/v0.1.1",
      "ts/v0.1.1-rc.1",
    ],
  );
});

test("bold text and code inside a link keep their markup, and the words stand alone", () => {
  const text = "**Breaking:** use [`effort`](https://example.org/) now";
  assert.deepEqual(inline(text), [
    { text: "Breaking:", href: undefined, parts: [{ text: "Breaking:" }] },
    { text: " use " },
    {
      text: "effort",
      href: "https://example.org/",
      parts: [{ text: "effort", code: true }],
    },
    { text: " now" },
  ]);
  assert.equal(label(text), "Breaking: use effort now");
});

test("highlights are titled, count as new and reach the feed", () => {
  const entry = (text) =>
    `## v0.2.0 · 2027-01-04\n\nTitle\n### Highlights\n- ${text}\n### Fixed\n- One.\n`;
  const releases = parseChangelog(entry("**Short title.** The `rest`."));
  assert.deepEqual(releases[0].highlights, [
    { title: "Short title", text: "The `rest`." },
  ]);
  assert.ok(has(releases[0], "new"));
  assert.deepEqual(releases[0].changes, [{ kind: "fixed", text: "One." }]);
  const url = "https://aro.computer/ai/changelog";
  assert.match(
    rss({ name: "Ai", url, feed: url + ".xml", releases }),
    /h3&gt;Short title&lt;\/h3/,
  );
  // A breaking change here would lose the label readers scan for.
  for (const text of ["Untitled.", "**Breaking:** you reconnect."])
    assert.throws(() => parseChangelog(entry(text)), /start a highlight/);
});

test("Markdown the changelog can't show stops the sync", () => {
  const entry = (text) =>
    `## v0.1.0 · 2027-01-04\n\nTitle\n### New\n- ${text}\n`;
  for (const text of ["An *aside*.", "**Unclosed.", "An `unclosed tick."])
    assert.throws(() => parseChangelog(entry(text)), /can't show/);
  assert.ok(parseChangelog(entry("Globs like `**/*.ts` work.")));
});

test("a client's release keeps its tag, so two clients can share a number", () => {
  const entry = (tag) => `## ${tag} · 2027-01-04\n\nTitle\n### New\n- One.\n`;
  const releases = parseChangelog(entry("go/v0.1.0") + entry("ts/v0.1.0"));
  assert.deepEqual(
    releases.map((r) => [r.version, r.client]),
    [
      ["go/v0.1.0", "go"],
      ["ts/v0.1.0", "ts"],
    ],
  );
  assert.equal(parseChangelog(entry("v0.1.0"))[0].client, undefined);
  assert.throws(() => parseChangelog(entry("rust/v0.1.0")), /Unexpected/);
});

test("a list other than New, Improved or Fixed fails instead of vanishing", () => {
  const source =
    "## v0.1.0 · 2027-01-04\n\nTitle\n\n### Changed\n\n- Something.\n";
  assert.throws(() => parseChangelog(source), /unknown list/);
});

test("release feeds link each version and escape its notes", () => {
  const url = "https://aro.computer/ai/changelog";
  const releases = parseChangelog(
    "## v0.1.0 · 2026-12-17\n\nA & B\n### New\n- Read [guide](https://example.org/?x=1&y=2) or `<tag>`.",
  );
  const feed = rss({ name: "Ai", url, feed: url + ".xml", releases });
  assert.ok(feed.includes(`<guid isPermaLink="true">${url}#v0.1.0</guid>`));
  assert.match(feed, /A &amp; B/);
  assert.match(feed, /&amp;lt;tag&amp;gt;/);
  assert.match(feed, /x=1&amp;amp;y=2/);
});

test("a duplicate feed identifier or impossible publication date stops sync", () => {
  const entry = "## v1.0.0 · 2026-02-28\n\nFirst\n### Fixed\n- Repair\n";
  assert.throws(() => parseChangelog(entry + entry), /Duplicate/);
  assert.throws(
    () => parseChangelog(entry.replace("02-28", "02-30")),
    /invalid release date/,
  );
});
