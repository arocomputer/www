// scripts/sync.mjs: what a product's docs/README.md publishes, and how links
// in its guides and changelog are checked and rewritten on the way in.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { contents, publish } from "../scripts/sync.mjs";

const CHANGELOG =
  "## v0.1.0 · 2027-01-04\n\nTitle\n\n### New\n\n- Something.\n";

/** A product checkout with the given files, plus a changelog unless one is given. */
function checkout(files) {
  const root = mkdtempSync(join(tmpdir(), "sync-"));
  for (const [path, text] of Object.entries({
    "CHANGELOG.md": CHANGELOG,
    ...files,
  })) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const guide = (file, { files = {}, readme } = {}) => {
  const root = checkout({
    "docs/README.md": readme ?? "[First](first.md) and [Other](other.md)",
    "docs/first.md": "# First\n\n## Set up\n",
    "docs/other.md": "# Other\n\n## Use it\n",
    ...files,
  });
  return { ...publish("ask", root), path: `app/ask/docs/articles/${file}.md` };
};

test("the README's guide links set the order, once each, and its headings start groups", () => {
  const readme = [
    "Start with [one](one.md), then [two](./two.md#part). See `[code](no.md)`.",
    "## Reference",
    "- [Three](three.md) and [one again](one.md)",
    "- [Contributing](contributing/setup.md)",
  ].join("\n");
  assert.deepEqual(contents(readme), [
    { file: "one" },
    { file: "two" },
    { file: "three", group: "Reference" },
  ]);
});

test("a link to another guide stays a guide link when its section exists", () => {
  const { files, problems } = guide("first", {
    files: { "docs/first.md": "# First\n\nSee [use](other.md#use-it).\n" },
  });
  assert.deepEqual(problems, []);
  assert.match(
    files.get("app/ask/docs/articles/first.md"),
    /\]\(other\.md#use-it\)/,
  );
});

test("a link to a section a guide doesn't have stops the sync", () => {
  const { problems } = guide("first", {
    files: { "docs/first.md": "# First\n\nSee [gone](other.md#gone).\n" },
  });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /other\.md has no "## " section for "#gone"/);
});

test("a link to another file in the product becomes a GitHub link, if the file exists", () => {
  const { files, problems } = guide("first", {
    files: {
      "docs/first.md": "# First\n\nRun [the script](../install.sh).\n",
      "install.sh": "#!/bin/sh\n",
    },
  });
  assert.deepEqual(problems, []);
  assert.match(
    files.get("app/ask/docs/articles/first.md"),
    /\]\(https:\/\/blob\.aro\.computer\/ask\/install\.sh\)/,
  );
});

test("a link to a file that doesn't exist stops the sync", () => {
  const { problems } = guide("first", {
    files: { "docs/first.md": "# First\n\nRun [the script](../gone.sh).\n" },
  });
  assert.match(problems.join("\n"), /gone\.sh, which doesn't exist/);
});

test("links inside code are copied as they are", () => {
  const text =
    "# First\n\n`[a](../nowhere.md)`\n\n```md\n[b](../nowhere.md)\n```\n";
  const { files, problems } = guide("first", {
    files: { "docs/first.md": text },
  });
  assert.deepEqual(problems, []);
  assert.equal(files.get("app/ask/docs/articles/first.md"), text);
});

test("a changelog link to a guide becomes its full URL on aro.computer", () => {
  const { files, problems } = guide("first", {
    files: {
      "CHANGELOG.md": CHANGELOG.replace(
        "Something.",
        "See [setup](docs/first.md#set-up).",
      ),
    },
  });
  assert.deepEqual(problems, []);
  assert.match(
    files.get("app/ask/changelog/changelog.md"),
    /\]\(https:\/\/aro\.computer\/ask\/docs\/first-request#set-up\)/,
  );
});

test("unreleased changes stay out of the site, whichever client they're for", () => {
  const draft = (name) =>
    `## ${name}\n\nDraft\n\n### New\n\n- [Later](gone.md).\n\n`;
  const { files, problems } = guide("first", {
    files: {
      "CHANGELOG.md":
        "# Releases\n\n" +
        draft("Unreleased") +
        draft("go/Unreleased") +
        CHANGELOG +
        "\n## ts/Unreleased\n",
    },
  });
  assert.deepEqual(problems, []);
  assert.equal(
    files.get("app/ask/changelog/changelog.md"),
    "# Releases\n\n" + CHANGELOG + "\n",
  );
});

test("a guide the README links but the product lacks stops the sync", () => {
  const { problems } = guide("first", {
    readme: "[First](first.md) [Gone](gone.md)",
  });
  assert.match(problems.join("\n"), /links gone\.md, which doesn't exist/);
});

test("Ai syncs its changelog and rewrites links to guides and examples", () => {
  const root = checkout({
    "docs/README.md": "[Overview](overview.md)",
    "docs/overview.md": "# Introduction\n\n[Example](../examples/turn.ts)\n",
    "examples/turn.ts": "",
    "CHANGELOG.md": CHANGELOG.replace(
      "Something.",
      "See [Ai](docs/overview.md).",
    ),
  });
  const { files, problems } = publish("ai", root);
  assert.deepEqual(problems, []);
  assert.equal(files.size, 3);
  assert.ok(
    files
      .get("app/ai/changelog/changelog.md")
      .includes("https://aro.computer/ai/docs/what-is-ai"),
  );
  assert.match(
    files.get("app/ai/docs/articles/overview.md"),
    /https:\/\/blob\.aro\.computer\/ai\/examples\/turn\.ts/,
  );
  assert.equal(
    JSON.parse(files.get("app/ai/docs/articles/guides.json"))[0].slug,
    "what-is-ai",
  );
});
