/**
 * Copy a product's public docs and changelog from its checkout,
 * checking every link on the way. Run it from the site root:
 * `node scripts/sync.mjs ask /path/to/ask`. The sync workflow runs it
 * against each product's default branch and publishes the result.
 *
 * The product decides what's published, so edit its docs there, never here:
 *
 * - docs/README.md links each public guide (`name.md`) in reading order. A
 *   `## ` heading there starts a group in the contents at the next guide.
 * - Each guide's first line, `# Title`, is its title.
 * - A `go` sample directly after a `ts` one shows as one sample with a switch
 *   (app/[product]/docs/samples.ts).
 * - CHANGELOG.md's releases must match the format
 *   read by parseChangelog in app/[product]/changelog/releases.ts. Its
 *   Unreleased sections stay in the product's repository until they ship.
 *
 * Links are rewritten as they're copied. A link to a published guide stays
 * `name.md#section` (the docs page turns it into the guide's URL) and the
 * section must be one of its `## ` headings. A link to any other file in the
 * repository becomes a link to it on blob.aro.computer, Aro's own reader
 * for its code (api/blob.ts), and the file must exist. Links
 * that start `https://`, `mailto:` or `#` are kept. Anything else stops the
 * sync, with every problem listed, and nothing is written.
 */
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, posix } from "node:path";
import { parseChangelog } from "../app/[product]/changelog/releases.ts";
import { anchor } from "../utils/anchor.ts";

/**
 * Every product whose docs the site publishes, by its display name and its
 * repository. `docs` holds the copied guides and guides.json. `site` gives the
 * public URL and `slugs` overrides filenames for individual routes.
 */
export const PRODUCTS = {
  ai: {
    name: "Ai",
    repo: "arocomputer/ai",
    docs: "app/ai/docs/articles",
    changelog: "app/ai/changelog/changelog.md",
    site: "https://aro.computer/ai/docs",
    slugs: { overview: "what-is-ai", first: "first-turn" },
  },
  ask: {
    name: "Ask",
    repo: "arocomputer/ask",
    docs: "app/ask/docs/articles",
    changelog: "app/ask/changelog/changelog.md",
    site: "https://aro.computer/ask/docs",
    slugs: { overview: "what-is-ask", first: "first-request" },
  },
  diffuse: {
    name: "Diffuse",
    repo: "arocomputer/diffuse",
    docs: "app/diffuse/docs/articles",
    changelog: "app/diffuse/changelog/changelog.md",
    site: "https://aro.computer/diffuse/docs",
    slugs: { overview: "what-is-diffuse", first: "first-review" },
  },
};

/** The guides docs/README.md links, in order, each with the group it starts. */
export function contents(readme) {
  const guides = [];
  let group;
  for (const line of readme.replaceAll("\r\n", "\n").split("\n")) {
    if (line.startsWith("## ")) group = line.slice(3).trim();
    for (const [, href] of outsideCode(line).matchAll(/\]\(([^)\s]+)\)/g)) {
      const file = href.split("#")[0].replace(/^\.\//, "");
      if (!/^[\w-]+\.md$/.test(file)) continue;
      const name = file.slice(0, -3);
      if (guides.some((g) => g.file === name)) continue;
      guides.push(group ? { file: name, group } : { file: name });
      group = undefined;
    }
  }
  return guides;
}

/** A line with its inline code blanked, so links inside code are left alone. */
function outsideCode(line) {
  return line.replace(/(`+)[\s\S]*?\1/g, (code) => " ".repeat(code.length));
}

/** A changelog without its `## Unreleased` sections, including a client's own (`## go/Unreleased`). */
export function released(changelog) {
  return changelog
    .replaceAll("\r\n", "\n")
    .split(/^(?=## )/m)
    .filter((section) => !/^## (?:\w+\/)?Unreleased\s*(?:\n|$)/.test(section))
    .join("");
}

/**
 * Read a product's docs and changelog from `source`. Return the files
 * to write (path to contents) and every problem found. Writes nothing.
 */
export function publish(product, source) {
  const config = PRODUCTS[product];
  if (!config) throw new Error(`Unknown product: ${product}`);
  const problems = [];
  const read = (path) => readFileSync(join(source, path), "utf8");

  const listed = contents(read("docs/README.md"));
  if (!listed.length) problems.push("docs/README.md links no guides.");
  const guides = [];
  const texts = new Map();
  for (const entry of listed) {
    const path = `docs/${entry.file}.md`;
    if (!existsSync(join(source, path))) {
      problems.push(
        `docs/README.md links ${entry.file}.md, which doesn't exist.`,
      );
      continue;
    }
    const text = read(path).replaceAll("\r\n", "\n");
    const title = text.match(/^# (.+)\n/)?.[1].trim();
    if (!title) problems.push(`${path} must start with a "# Title" line.`);
    texts.set(entry.file, text);
    guides.push({
      file: entry.file,
      slug: config.slugs[entry.file] ?? entry.file,
      title: title ?? entry.file,
      ...(entry.group && { group: entry.group }),
    });
  }

  const sections = new Map(
    [...texts].map(([file, text]) => [
      file,
      new Set(
        [...withoutFences(text).matchAll(/^## (.+)$/gm)].map((m) =>
          anchor(m[1].trim()),
        ),
      ),
    ]),
  );

  /** Rewrite one link found in `from` (a path in the product repository). */
  function resolve(href, from, guideLink) {
    if (/^(https:\/\/|mailto:)/.test(href)) return href;
    const [path, fragment] = href.split("#");
    if (!path) {
      const own = from.match(/^docs\/([\w-]+)\.md$/)?.[1];
      if (!own) return problem(`${from}: "${href}" points at no guide.`);
      if (!sections.get(own)?.has(fragment))
        return problem(`${from}: no "## " section matches "${href}".`);
      return href;
    }
    if (/^[a-z]+:/i.test(path))
      return problem(`${from}: "${href}" should be an https:// link.`);
    const target = posix.normalize(posix.join(posix.dirname(from), path));
    if (target.startsWith("..") || posix.isAbsolute(target))
      return problem(`${from}: "${href}" leaves the repository.`);
    const guide = guides.find((g) => `docs/${g.file}.md` === target);
    if (guide) {
      if (fragment && !sections.get(guide.file).has(fragment))
        return problem(
          `${from}: ${guide.file}.md has no "## " section for "#${fragment}".`,
        );
      return guideLink(guide, fragment);
    }
    if (!existsSync(join(source, target)))
      return problem(
        `${from}: "${href}" points at ${target}, which doesn't exist.`,
      );
    return (
      `https://blob.aro.computer/${config.repo.split("/")[1]}/${target}` +
      (fragment ? `#${fragment}` : "")
    );
  }
  function problem(message) {
    problems.push(message);
    return "";
  }

  const files = new Map();
  for (const guide of guides) {
    const from = `docs/${guide.file}.md`;
    files.set(
      `${config.docs}/${guide.file}.md`,
      rewrite(texts.get(guide.file), (href) =>
        resolve(href, from, (g, f) => `${g.file}.md` + (f ? `#${f}` : "")),
      ),
    );
  }
  files.set(
    `${config.docs}/guides.json`,
    JSON.stringify(guides, null, 2) + "\n",
  );

  const changelog = rewrite(released(read("CHANGELOG.md")), (href) =>
    resolve(
      href,
      "CHANGELOG.md",
      (g, f) => `${config.site}/${g.slug}` + (f ? `#${f}` : ""),
    ),
  );
  try {
    parseChangelog(changelog);
  } catch (error) {
    problems.push(`CHANGELOG.md: ${error.message}`);
  }
  files.set(config.changelog, changelog);

  return { files, problems };
}

/** Rewrite every [text](link) outside code with `change(link)`. */
function rewrite(markdown, change) {
  let fence = false;
  return markdown
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      if (fence) return line;
      const plain = outsideCode(line);
      let out = "";
      let at = 0;
      for (const m of plain.matchAll(/\]\(([^)\s]+)\)/g)) {
        const start = m.index + 2;
        out += line.slice(at, start) + change(m[1]);
        at = start + m[1].length;
      }
      return out + line.slice(at);
    })
    .join("\n");
}

/** Markdown with its fenced code blocks removed, so `## ` in code isn't a heading. */
function withoutFences(markdown) {
  let fence = false;
  return markdown
    .split("\n")
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) fence = !fence;
      return !fence && !/^\s*(```|~~~)/.test(line);
    })
    .join("\n");
}

if (import.meta.main) {
  const [product, source] = process.argv.slice(2);
  if (!product || !source)
    throw new Error("Usage: node scripts/sync.mjs PRODUCT /path/to/checkout");
  const { files, problems } = publish(product, source);
  if (problems.length) {
    console.error(`Not synced. ${product}'s docs need fixing first:`);
    for (const p of problems) console.error(`- ${p}`);
    process.exit(1);
  }
  // A guide dropped from docs/README.md leaves the site too.
  const docs = PRODUCTS[product].docs;
  for (const name of readdirSync(docs))
    if (!files.has(`${docs}/${name}`)) rmSync(join(docs, name));
  for (const [path, text] of files) writeFileSync(path, text);
  console.log(`Synced ${files.size} files from ${product}.`);
}
