import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseChangelog } from "../app/[product]/changelog/releases.ts";
import { rss } from "../app/[product]/changelog.xml/feed.ts";

for (const product of ["ask", "ai", "diffuse"])
  test(`${product}'s changelog parses and has a release`, () => {
    const releases = parseChangelog(
      readFileSync(`app/${product}/changelog/changelog.md`, "utf8"),
    );
    assert.ok(releases.some((release) => release.date));
  });

test("two clients' sections, kept apart in the file, run by date with the unreleased on top", () => {
  const entry = (heading) => `## ${heading}\n\nTitle\n### New\n- One.\n`;
  const releases = parseChangelog(
    entry("go/v0.1.1 · 2027-01-04") +
      entry("ts/Unreleased") +
      entry("ts/v0.1.2 · 2027-01-09") +
      entry("ts/v0.1.1 · 2027-01-04"),
  );
  assert.deepEqual(
    releases.map((release) => release.version),
    ["ts/Next", "ts/v0.1.2", "go/v0.1.1", "ts/v0.1.1"],
  );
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

test("each client keeps its own unreleased section", () => {
  const releases = parseChangelog(
    "## go/Unreleased\n\nGo next\n### New\n- One\n\n## ts/Unreleased\n\n" +
      "## Unreleased\n\nShared\n### Fixed\n- Two\n",
  );
  assert.deepEqual(
    releases.map(({ version, client, date }) => [version, client, date]),
    [
      ["go/Next", "go", undefined],
      ["Next", undefined, undefined],
    ],
  );
});

test("a list other than New, Improved or Fixed fails instead of vanishing", () => {
  const source =
    "## v0.1.0 · 2027-01-04\n\nTitle\n\n### Changed\n\n- Something.\n";
  assert.throws(() => parseChangelog(source), /unknown list/);
});

test("release feeds skip drafts and keep the version permalink across edits", () => {
  const url = "https://aro.computer/ai/changelog";
  const releases = parseChangelog(
    "## Unreleased\n\nDraft\n### New\n- Later\n\n## v0.1.0 · 2026-12-17\n\nA & B\n### New\n- Read [guide](https://example.org/?x=1&y=2) or `<tag>`.",
  );
  const feed = rss({ name: "Ai", url, feed: url + ".xml", releases });
  assert.doesNotMatch(feed, /Draft|Later|Unreleased/);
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
