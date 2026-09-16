import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Import e's guides into the site.
 *
 * `docs/` in intuitums/e is the only copy of the documentation: the repository
 * renders it on GitHub, the binary embeds it for `e docs`, and this script
 * turns it into pages. It reads a checkout (`E_DOCS_PATH`) or the repository
 * tarball (`E_DOCS_REF`, default `main`), rewrites the links to site routes or
 * GitHub, and writes `src/generated/docs.json` for the pages, the sidebar,
 * the search index, and llms.txt.
 *
 * The front matter contract is documented in e's `docs/README.md`; changing it
 * means changing this file in the same breath.
 */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "src/generated/docs.json");
const REPO = "intuitums/e";
const REF = process.env.E_DOCS_REF ?? "main";
const BLOB = `https://github.com/${REPO}/blob/${REF}`;

/** The guides' directory: a local checkout, or the tagged tarball. */
export async function docsDir() {
  const local = process.env.E_DOCS_PATH;
  if (local) {
    const docs = join(local, "docs");
    if (!existsSync(docs)) throw new Error(`E_DOCS_PATH has no docs/: ${docs}`);
    return docs;
  }
  const scratch = join(tmpdir(), `docs-import-${process.pid}`);
  await rm(scratch, { recursive: true, force: true });
  await mkdir(scratch, { recursive: true });
  const response = await fetch(
    `https://codeload.github.com/${REPO}/tar.gz/refs/heads/${REF}`,
  );
  if (!response.ok) throw new Error(`cannot fetch ${REF}: HTTP ${response.status}`);
  const tarball = join(scratch, "e.tar.gz");
  await writeFile(tarball, Buffer.from(await response.arrayBuffer()));
  execFileSync("tar", ["-xzf", tarball, "-C", scratch]);
  const [root] = (await readdir(scratch)).filter((name) => name !== "e.tar.gz");
  return join(scratch, root, "docs");
}

/** `---` block at the top of a file, as `key: value` pairs. */
export function frontMatter(text) {
  const lines = text.split("\n");
  if (lines[0]?.trimEnd() !== "---") return { fields: {}, body: text };
  const fields = {};
  let end = 1;
  for (; end < lines.length; end += 1) {
    if (lines[end].trimEnd() === "---") break;
    const at = lines[end].indexOf(":");
    if (at < 0) continue;
    fields[lines[end].slice(0, at).trim()] = lines[end].slice(at + 1).trim();
  }
  return { fields, body: lines.slice(end + 1).join("\n") };
}

/**
 * Heading text to anchor id. The rule follows GitHub's — lowercase, punctuation
 * dropped, spaces to dashes — so an anchor that works in the repository
 * (`extensions.md#results-by-method`) also works on the site.
 */
export function slug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s+/g, "-");
}

/**
 * Split a guide into its lead, one section per `##` heading, and one subsection
 * per `###` inside it. The page component renders those headings itself so it
 * can build "on this page" from them, which is why none are left in the body.
 */
export function sections(body) {
  const withoutTitle = body.replace(/^\s*#\s+.*\n/, "");
  const parts = withoutTitle.split(/^## /m);
  const lead = parts.shift().trim();
  const heading = (block) => {
    const [title, ...rest] = block.split("\n");
    const trimmed = title.trim();
    return { id: slug(trimmed), title: trimmed, body: rest.join("\n").trim() };
  };
  return {
    lead,
    sections: parts.map((part) => {
      const [first, ...rest] = part.split(/^### /m);
      return { ...heading(first), subsections: rest.map(heading) };
    }),
  };
}

/**
 * Point a guide's links at their destinations on the site: another guide
 * becomes its route, and anything outside `docs/` becomes the repository, since
 * only this folder is published.
 */
export function rewriteLinks(body, sourcePath, routes) {
  return body.replace(/\]\(([^)\s]+)\)/g, (whole, target) => {
    if (/^(https?:|mailto:|#)/.test(target)) return whole;
    const [file, fragment] = target.split("#");
    if (!file) return whole;
    const resolved = posix.normalize(posix.join(posix.dirname(sourcePath), file));
    const route = routes.get(resolved);
    if (route) return `](${route}${fragment ? `#${fragment}` : ""})`;
    return `](${BLOB}/${resolved}${fragment ? `#${fragment}` : ""})`;
  });
}

/** The generated index: groups in order, then their guides. */
export async function build(docs) {
  const entries = await readdir(docs, { withFileTypes: true });
  const groups = [];
  for (const entry of entries.filter((item) => item.isDirectory())) {
    const readme = join(docs, entry.name, "README.md");
    if (!existsSync(readme)) {
      throw new Error(`${entry.name}/ has no README.md naming the group`);
    }
    const { fields } = frontMatter(await readFile(readme, "utf8"));
    for (const key of ["title", "description", "order"]) {
      if (!fields[key]) throw new Error(`${entry.name}/README.md needs \`${key}\``);
    }
    groups.push({
      slug: entry.name,
      title: fields.title,
      description: fields.description,
      order: Number(fields.order),
    });
  }
  groups.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  // Guides first, so link rewriting knows every route before it runs.
  const sources = [];
  for (const group of groups) {
    for (const entry of await readdir(join(docs, group.slug), { withFileTypes: true })) {
      if (!entry.isFile() || !/\.mdx?$/.test(entry.name)) continue;
      if (entry.name === "README.md") continue;
      const path = join(docs, group.slug, entry.name);
      const source = posix.join("docs", group.slug, entry.name);
      const { fields, body } = frontMatter(await readFile(path, "utf8"));
      for (const key of ["title", "description", "order"]) {
        if (!fields[key]) throw new Error(`${source} needs front matter \`${key}\``);
      }
      const slugName = entry.name.replace(/\.mdx?$/, "");
      sources.push({
        slug: slugName,
        route: `/e/docs/${slugName}`,
        group: group.slug,
        order: Number(fields.order),
        title: fields.title,
        description: fields.description,
        source,
        body,
      });
    }
  }
  const routes = new Map(sources.map((doc) => [doc.source, doc.route]));

  const docs_ = sources
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug))
    .map((doc) => {
      const body = rewriteLinks(doc.body, doc.source, routes);
      const split = sections(body);
      return {
        slug: doc.slug,
        route: doc.route,
        group: doc.group,
        order: doc.order,
        title: doc.title,
        description: doc.description,
        source: doc.source,
        lead: split.lead || doc.description,
        sections: split.sections,
      };
    });

  // Every anchor a guide points at must exist, on its own page or another:
  // GitHub resolves a fragment by luck, the site either has the heading or
  // ships a dead link.
  const anchors = new Map(
    docs_.map((doc) => [
      doc.route,
      new Set(
        doc.sections.flatMap((section) => [
          section.id,
          ...section.subsections.map((sub) => sub.id),
        ]),
      ),
    ]),
  );
  for (const doc of docs_) {
    const text = doc.sections.map((section) => section.body).join("\n") + doc.lead;
    for (const [, target, fragment] of text.matchAll(/\]\(([^)#]*)#([a-z0-9-]+)\)/g)) {
      const page = target === "" ? doc.route : target;
      if (!anchors.has(page)) continue;
      if (!anchors.get(page).has(fragment)) {
        throw new Error(`${doc.source} links to ${target || "this page"}#${fragment}, which no heading has`);
      }
    }
  }

  return { ref: REF, groups, docs: docs_ };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = await build(await docsDir());
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(index, null, 2) + "\n");
  console.log(
    `e docs: ${index.docs.length} guides in ${index.groups.length} groups (${index.ref})`,
  );
}
