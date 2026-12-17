// Ask's changelog: app/ask/changelog/changelog.md, synced from the Ask
// repository, read by parseChangelog in app/ask/changelog/releases.ts.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseChangelog } from "../app/ask/changelog/releases.ts";

test("the synced changelog runs newest first, only the top undated", () => {
  const releases = parseChangelog(
    readFileSync("app/ask/changelog/changelog.md", "utf8"),
  );
  assert.ok(releases.length);
  assert.ok(releases.slice(1).every((release) => release.date));
  const dates = releases.filter((r) => r.date).map((r) => r.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test("a list other than New, Improved or Fixed fails instead of vanishing", () => {
  const source =
    "## v0.1.0 · 2027-01-04\n\nTitle\n\n### Changed\n\n- Something.\n";
  assert.throws(() => parseChangelog(source), /unknown list/);
});
