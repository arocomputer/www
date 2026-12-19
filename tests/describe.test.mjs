// scripts/describe.mjs: the title and description of a docs sync pull request.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describe } from "../scripts/describe.mjs";

test("a sync lists each changed page with its link on aro.computer", () => {
  const install = { file: "install", slug: "install", title: "Install Ask" };
  const old = { file: "old", slug: "old", title: "Old guide" };
  const added = { file: "new", slug: "new", title: "New guide" };
  const { title, body } = describe({
    product: "ask",
    source: "b".repeat(40),
    previous: "a".repeat(40),
    changes: [
      ["M", "app/ask/docs/articles/install.md"],
      ["D", "app/ask/docs/articles/old.md"],
      ["A", "app/ask/docs/articles/new.md"],
      ["M", "app/ask/changelog/changelog.md"],
    ],
    before: [install, old],
    after: [install, added],
    changelog: {
      before: "## v0.1.0 · 2027-01-04\n\nFirst\n\n### New\n\n- One.\n",
      after:
        "## v0.2.0 · 2027-02-01\n\nSecond\n\n### Fixed\n\n- Two.\n\n" +
        "## v0.1.0 · 2027-01-04\n\nFirst\n\n### New\n\n- One.\n",
    },
  });
  assert.match(
    body,
    /\| Updated \| \[Install Ask\]\(https:\/\/aro\.computer\/ask\/docs\/install\) \|/,
  );
  assert.match(body, /\| Removed \| Old guide \|/);
  assert.match(
    body,
    /\| Added \| \[New guide\]\(https:\/\/aro\.computer\/ask\/docs\/new\) \|/,
  );
  assert.match(
    body,
    /\| Updated \| \[Changelog\]\(https:\/\/aro\.computer\/ask\/changelog\): v0\.2\.0, Second \|/,
  );
  assert.match(body, /compare\/aaaaaaa\.\.\.bbbbbbb/);
  assert.equal(
    title,
    "docs: update Ask's docs (Install Ask, Old guide and 2 more)",
  );
});

test("a changelog edit outside its releases leaves no empty list of them", () => {
  const { title, body } = describe({
    product: "ask",
    source: "b".repeat(40),
    changes: [["M", "app/ask/changelog/changelog.md"]],
    before: [],
    after: [],
  });
  assert.equal(title, "docs: update Ask's docs (Changelog)");
  assert.match(body, /\/changelog\) \|/);
});
