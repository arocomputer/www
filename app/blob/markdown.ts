import "server-only";
import { Marked, Renderer, type Token, type TokensList } from "marked";
import { anchor } from "@/utils/anchor";
import { raw } from "./github";

/**
 * Renders a Markdown file from a repository (a README, a doc) as HTML for
 * blob. Links and pictures written relative to the file are pointed back
 * into blob and at the file's bytes on GitHub, so they work here as they do
 * there. HTML written into the Markdown, as READMEs use for a centred
 * title and badges, keeps only plain tags and attributes (`clean`), so
 * nothing in it can run. Code blocks come back on their own, as `code`,
 * for the page to colour and show with a copy button
 * (components/example.tsx); everything between them comes back as HTML.
 * Front matter (the `---` block of settings atop a skill or a page) comes
 * first, as a table of its keys and values, as GitHub shows it. Two more
 * things work as they do there: a heading used twice gets a numbered id
 * (`new`, `new-1`), and a quote marked `[!NOTE]` is titled "Note".
 */
const ALLOWED: Record<string, string[]> = Object.fromEntries([
  ...["p", "div", "h1", "h2", "h3", "h4"].map((t) => [t, ["align"]]),
  ...["b", "strong", "i", "em", "br", "span", "sub", "sup", "code", "kbd"].map(
    (t) => [t, []],
  ),
  ...["details", "summary", "ul", "ol", "li", "picture"].map((t) => [t, []]),
  ["a", ["href", "title"]],
  ["img", ["src", "alt", "width", "height", "title", "align"]],
  ["source", ["srcset", "media", "type"]],
]);

/** A run of the file as HTML, or one of its code blocks as text with the language its fence names. */
export type Part = { html: string } | { code: string; lang?: string };

export function markdown(
  text: string,
  {
    repo,
    sha,
    path,
    href,
  }: {
    repo: string;
    sha: string;
    /** The Markdown file's own path, which its relative links start from. */
    path: string;
    /** The blob address of a path in the same repository and commit. */
    href: (path: string) => string;
  },
) {
  const folder = path.split("/").slice(0, -1);
  const inside = (link: string) => {
    if (/^([a-z]+:|#|\/\/)/i.test(link)) return null;
    const parts = link.startsWith("/") ? [] : [...folder];
    for (const part of link.split("#")[0].split("/")) {
      if (part === "..") parts.pop();
      else if (part && part !== ".") parts.push(decodeURIComponent(part));
    }
    return parts.join("/");
  };

  const renderer = new Renderer();
  const escape = (html: string) =>
    html.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const point = (link: string, picture: boolean) => {
    if (/^\s*(javascript|data|vbscript):/i.test(link)) return "#";
    const to = inside(link);
    if (to === null) return link;
    const fragment = link.includes("#") ? `#${link.split("#")[1]}` : "";
    return picture ? raw(repo, sha, to) : href(to) + fragment;
  };

  const clean = (html: string) =>
    html
      .replace(/<(script|style|iframe|object)\b[\s\S]*?<\/\1\s*>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(\/?)([a-z][\w-]*)\b([^>]*)>/gi, (_, close, tag, rest) => {
        const name = tag.toLowerCase();
        const allowed = ALLOWED[name];
        if (!allowed) return "";
        if (close) return `</${name}>`;
        const attributes = [
          ...rest.matchAll(/([\w-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g),
        ]
          .map(([, key, value]) => [
            key.toLowerCase(),
            value.replace(/^["']|["']$/g, ""),
          ])
          .filter(([key]) => allowed.includes(key))
          .map(([key, value]) => {
            const v =
              key === "href" || key === "src"
                ? point(value, key === "src")
                : key === "srcset"
                  ? value
                      .split(",")
                      .map((part: string) => {
                        const [url, ...size] = part.trim().split(/\s+/);
                        return [point(url, true), ...size].join(" ");
                      })
                      .join(", ")
                  : value;
            return ` ${key}="${escape(v).replace(/"/g, "&quot;")}"`;
          })
          .join("");
        return `<${name}${attributes}${name === "img" ? ' loading="lazy"' : ""}>`;
      });
  renderer.html = ({ text }) => clean(text);
  const used = new Map<string, number>();
  renderer.heading = function ({ tokens, depth, text }) {
    const name = anchor(text);
    const times = used.get(name) ?? 0;
    used.set(name, times + 1);
    const id = times ? `${name}-${times}` : name;
    return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
  };
  renderer.blockquote = function ({ tokens, text }) {
    const body = this.parser.parse(tokens);
    const kind = ALERT.exec(text)?.[1];
    if (!kind) return `<blockquote>${body}</blockquote>`;
    const title = kind[0] + kind.slice(1).toLowerCase();
    const rest = body.replace(`[!${kind}]`, "").replace(/<p>\s*<\/p>/, "");
    return `<blockquote data-alert><p>${title}</p>${rest}</blockquote>`;
  };
  renderer.link = function ({ href: link, title, tokens }) {
    const target = point(link, false);
    const outside = /^https?:/.test(target);
    return `<a href="${escape(target)}"${title ? ` title="${escape(title)}"` : ""}${
      outside ? ' rel="noreferrer"' : ""
    }>${this.parser.parseInline(tokens)}</a>`;
  };
  renderer.image = ({ href: src, title, text }) => {
    const target = point(src, true);
    return `<img src="${escape(target)}" alt="${escape(text)}"${
      title ? ` title="${escape(title)}"` : ""
    } loading="lazy">`;
  };

  const front = FRONT.exec(text);
  const parts: Part[] = front ? [{ html: settings(front[1], escape) }] : [];
  const marked = new Marked({ renderer, gfm: true, async: false });
  const tokens = marked.lexer(front ? text.slice(front[0].length) : text);
  let run: Token[] = [];
  const flush = () => {
    if (!run.length) return;
    const chunk = Object.assign(run, { links: tokens.links }) as TokensList;
    parts.push({ html: marked.parser(chunk) });
    run = [];
  };
  for (const token of tokens) {
    if (token.type === "code") {
      flush();
      parts.push({ code: token.text, lang: token.lang || undefined });
    } else run.push(token);
  }
  flush();
  return parts;
}

const ALERT = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/;

function settings(yaml: string, escape: (text: string) => string) {
  const rows: [string, string][] = [];
  for (const line of yaml.split(/\r?\n/)) {
    const pair = /^([\w.-]+):\s*(.*)$/.exec(line);
    if (pair) rows.push([pair[1], pair[2]]);
    else if (rows.length && line.trim())
      rows[rows.length - 1][1] += ` ${line.trim()}`;
  }
  const value = (text: string) =>
    escape(text.replace(/^[>|]-?\s*/, "").replace(/^(["'])(.*)\1$/, "$2"));
  return `<table data-front><tbody>${rows
    .map(
      ([key, text]) =>
        `<tr><th>${escape(key)}</th><td>${value(text)}</td></tr>`,
    )
    .join("")}</tbody></table>`;
}
