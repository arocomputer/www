/** Render the synced Ask Markdown and derive heading anchors and search text for the page and index. */
import { cache } from "react";
import { Marked, Renderer } from "marked";
import { guidePath, guides } from "@/utils/guides";
import { anchor } from "@/utils/anchor";

/**
 * Turn a guide's `name.md#section` links into its page on Aro. scripts/sync.mjs
 * has already checked every link and pointed the rest at full URLs.
 */
function destination(href: string) {
  if (/^(#|https:\/\/|mailto:)/.test(href)) return href;
  const [file, fragment] = href.split("#");
  const guide = guides.find((g) => `${g.file}.md` === file);
  if (!guide) throw new Error(`Unknown Ask documentation link: ${href}`);
  return guidePath(guide.slug) + (fragment ? `#${fragment}` : "");
}

const markdown = new Marked({
  renderer: {
    html() {
      throw new Error("Raw HTML in an Ask guide");
    },
    link(token) {
      return Renderer.prototype.link.call(this, {
        ...token,
        href: destination(token.href),
      });
    },
  },
});

/** Split at plain level-two headings so search and navigation always land on the same section. */
export const readGuide = cache(async (guide: (typeof guides)[number]) => {
  const { default: source }: { default: string } = await import(
    `./articles/${guide.file}.md`
  );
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
    // Prefer prose in result excerpts, keeping commands and table fields searchable.
    const tokens = markdown.lexer(body);
    const prose = tokens.filter(
      (t) =>
        t.type === "paragraph" || t.type === "blockquote" || t.type === "list",
    );
    const text = [...prose, ...tokens.filter((t) => !prose.includes(t))]
      .map((token) => token.raw)
      .join(" ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/```\w*|[`*|>]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    const blocks = tokens
      .filter((t) => t.type !== "space")
      .map((token) =>
        token.type === "code"
          ? { code: token.text as string }
          : { html: markdown.parser([token]) },
      );
    return { id, heading, text, blocks };
  });
});
