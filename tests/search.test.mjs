/** A query can name a page, a nested heading or words in the body. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { matches } from "../app/[product]/docs/search.ts";

test("a matching section in its own guide outranks a cross-reference", () => {
  const entries = [
    { page: "Sessions", heading: "Worktrees", text: "See the worktree guide." },
    {
      page: "Permissions and worktrees",
      heading: "Worktrees",
      text: "Start from a commit.",
    },
  ];
  assert.equal(matches(entries, "worktree")[0], entries[1]);
});
test("search can combine a page title with a term found only in its text", () => {
  const entries = [
    { page: "Settings", heading: "Environment", text: "Set ASK_HOME" },
    { page: "Settings", heading: "Task timeout", text: "Seconds" },
    { page: "Install", heading: "Files", text: "Set ASK_HOME" },
  ];
  assert.deepEqual(matches(entries, "  settings   ask_home "), [entries[0]]);
});

test("arrow keys follow grouped results in order of each guide’s best match", () => {
  const entries = [
    { page: "Sessions", heading: "History", text: "Find a session" },
    { page: "Commands", heading: "History options", text: "Flags" },
    { page: "Sessions", heading: "Retention", text: "Clear history" },
  ];
  assert.deepEqual(matches(entries, "history"), [
    entries[0],
    entries[2],
    entries[1],
  ]);
});
