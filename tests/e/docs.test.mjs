import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { build, slug } from "../../scripts/e/docs.mjs";

/**
 * The import reads e's `docs/` and turns it into this site's pages. These pin
 * the contract the repository documents in its own `docs/README.md`: the folder
 * is the group, the file stem is the route, front matter is the metadata, and a
 * link to another guide becomes that guide's page.
 */

const lines = (...rows) => rows.join("\n") + "\n";

/** A small docs tree with the shapes that matter, built in a temp directory. */
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "docs-fixture-"));
  await mkdir(join(root, "start"), { recursive: true });
  await mkdir(join(root, "usage"), { recursive: true });
  await writeFile(
    join(root, "start", "README.md"),
    lines("---", "title: Start", "description: begin here", "order: 1", "---"),
  );
  await writeFile(
    join(root, "usage", "README.md"),
    lines("---", "title: Usage", "description: day to day", "order: 2", "---"),
  );
  await writeFile(
    join(root, "start", "models.md"),
    lines(
      "---",
      "title: Models",
      "description: models.json",
      "order: 2",
      "---",
      "",
      "Models come from a file.",
      "",
      "## Dialects",
      "",
      "See [sessions](../usage/sessions.md) and [the source](../../src/lib.rs).",
      "",
      "### Nested heading",
      "",
      "More prose.",
    ),
  );
  await writeFile(
    join(root, "usage", "sessions.md"),
    lines(
      "---",
      "title: Sessions",
      "description: resume work",
      "order: 1",
      "---",
      "",
      "A session is a conversation.",
      "",
      "## Resume",
      "",
      "Back to [models](../start/models.md#dialects).",
    ),
  );
  return root;
}

test("a group's README names it and orders it", async () => {
  const index = await build(await fixture());
  assert.deepEqual(
    index.groups.map((group) => [group.slug, group.title, group.order]),
    [
      ["start", "Start", 1],
      ["usage", "Usage", 2],
    ],
  );
});

test("a guide becomes a page with its sections and subsections", async () => {
  const index = await build(await fixture());
  const models = index.docs.find((entry) => entry.slug === "models");
  assert.equal(models.route, "/e/docs/models");
  assert.equal(models.title, "Models");
  assert.equal(models.lead, "Models come from a file.");
  assert.deepEqual(
    models.sections.map((section) => [section.id, section.title]),
    [["dialects", "Dialects"]],
  );
  assert.deepEqual(
    models.sections[0].subsections.map((sub) => sub.id),
    ["nested-heading"],
  );
});

test("links point at routes, or at the repository when they are not pages", async () => {
  const index = await build(await fixture());
  const body = index.docs.find((entry) => entry.slug === "models").sections[0].body;
  assert.match(body, /\]\(\/e\/docs\/sessions\)/);
  assert.match(
    body,
    /\]\(https:\/\/github\.com\/intuitums\/e\/blob\/main\/src\/lib\.rs\)/,
  );
});

test("a guide without front matter stops the import", async () => {
  const root = await fixture();
  await writeFile(
    join(root, "usage", "sessions.md"),
    lines("# Sessions", "", "No front matter."),
  );
  await assert.rejects(() => build(root), /needs front matter/);
});

test("a group README without an order stops the import", async () => {
  const root = await fixture();
  await writeFile(
    join(root, "usage", "README.md"),
    lines("---", "title: Usage", "description: day to day", "---"),
  );
  await assert.rejects(() => build(root), /needs `order`/);
});

test("heading slugs match the anchors the repository already uses", () => {
  assert.equal(slug("Asking e: `ui.*` and `session.*`"), "asking-e-ui-and-session");
  assert.equal(slug("The side pane"), "the-side-pane");
  assert.equal(slug("Results by method"), "results-by-method");
});
