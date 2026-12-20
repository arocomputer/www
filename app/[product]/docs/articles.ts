/** Render the synced Markdown and derive heading anchors and search text for the page and index. */
import { cache } from "react";
import { Marked, Renderer } from "marked";
import { notFound } from "next/navigation";
import { guidePath, collections, type Collection } from "@/utils/guides";
import { isExternal } from "@/utils/site";
import { anchor } from "@/utils/anchor";
import { pair } from "./samples";

/** Only registered products can resolve Markdown files or generate a search index. */
export function collection(product: string) {
  const docs = collections.find((entry) => entry.product === product);
  if (!docs) notFound();
  return docs;
}

/** Resolve relative guide links within the current product, preserving section fragments. */
function destination({ product, guides }: Collection, href: string) {
  if (/^(#|https:\/\/|mailto:)/.test(href)) return href;
  const [file, fragment] = href.split("#");
  const guide = guides.find((g) => `${g.file}.md` === file);
  if (!guide) throw new Error(`Unknown ${product} documentation link: ${href}`);
  return guidePath(product, guide.slug) + (fragment ? `#${fragment}` : "");
}

/** Each product's guides by filename. The bundler needs every folder written out. */
const read = {
  ask: (file: string) => import(`../../ask/docs/articles/${file}.md`),
  ai: (file: string) => import(`../../ai/docs/articles/${file}.md`),
  diffuse: (file: string) => import(`../../diffuse/docs/articles/${file}.md`),
};

/** Split at plain level-two headings so search and navigation land on the same section. */
export const readGuide = cache(
  async (docs: Collection, guide: Collection["guides"][number]) => {
    const { default: source }: { default: string } = await read[docs.product](
      guide.file,
    );
    const markdown = new Marked({
      renderer: {
        html() {
          throw new Error(`Raw HTML in ${docs.name} guide ${guide.file}`);
        },
        link(token) {
          const href = destination(docs, token.href);
          const html = Renderer.prototype.link.call(this, { ...token, href });
          return isExternal(href)
            ? html.replace(
                /^<a /,
                '<a target="_blank" rel="noopener noreferrer" ',
              )
            : html;
        },
      },
    });
    const [intro, ...parts] = source
      .trim()
      .replaceAll("\r\n", "\n")
      .split(/^## /m);
    const [title, ...lead] = intro.split("\n");
    if (title !== "# " + guide.title)
      throw new Error(`Unexpected title in ${guide.file}.md`);
    const sections = [{ heading: "", body: lead.join("\n").trim() }];
    for (const part of parts) {
      const [heading, ...lines] = part.split("\n");
      sections.push({ heading, body: lines.join("\n").trim() });
    }
    return sections.map(({ heading, body }) => {
      const id = anchor(heading);
      const tokens = markdown.lexer(body);
      const prose = tokens.filter(
        (t) =>
          t.type === "paragraph" ||
          t.type === "blockquote" ||
          t.type === "list",
      );
      const text = [...prose, ...tokens.filter((t) => !prose.includes(t))]
        .map((token) =>
          // A table's second row only draws the line under its headings.
          token.type === "table" ? token.raw.replace(/\n.*/, "") : token.raw,
        )
        .join(" ")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/```\w*|[`*|>]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      const blocks = pair(
        tokens
          .filter((t) => t.type !== "space")
          .map((token) =>
            token.type === "code"
              ? { code: token.text as string, lang: token.lang as string }
              : { html: markdown.parser([token]) },
          ),
      );
      return { id, heading, text, blocks };
    });
  },
);
