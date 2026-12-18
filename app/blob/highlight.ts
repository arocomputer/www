import "server-only";
import {
  createHighlighterCore,
  type HighlighterCore,
  type ThemeRegistration,
} from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { kind } from "./languages";

/**
 * Colours code on the server, so no highlighter is sent to the browser,
 * the way GitHub colours it: each kind of code its own hue (keywords,
 * strings, functions, constants, variables and types, tags, comments),
 * from GitHub's own rules for which scopes take which (`THEME`). The hues
 * are Aro's, set in blob.module.css for light and dark as the one-letter
 * classes `letter` gives each run.
 *
 * Only the languages Aro's repositories are written in are loaded, and
 * with the JavaScript regex engine rather than WebAssembly, so the Worker
 * stays small. Which grammar a file takes is in languages.ts.
 */

const MOST_LINES = 5000;

const as = (kind: string) => `var(--code-${kind})`;

/**
 * GitHub's light theme's rules, in its order (a later rule wins), with each
 * of its colours swapped for the kind of code it marks: k keywords,
 * s strings, f functions, c constants, properties and the like, v variables
 * and names being defined, t tags, m comments, and "" the text's own colour.
 */
const RULES: [string[], string][] = [
  [["comment", "punctuation.definition.comment", "string.comment"], "m"],
  [
    [
      "constant",
      "entity.name.constant",
      "variable.other.constant",
      "variable.other.enummember",
      "variable.language",
      "entity",
    ],
    "c",
  ],
  [["entity.name", "meta.export.default", "meta.definition.variable"], "v"],
  [
    [
      "variable.parameter.function",
      "meta.jsx.children",
      "meta.block",
      "meta.tag.attributes",
      "entity.name.constant",
      "meta.object.member",
      "meta.embedded.expression",
    ],
    "",
  ],
  [["entity.name.function"], "f"],
  [["entity.name.tag", "support.class.component"], "t"],
  [["keyword"], "k"],
  [["storage", "storage.type"], "k"],
  [
    [
      "storage.modifier.package",
      "storage.modifier.import",
      "storage.type.java",
    ],
    "",
  ],
  [
    [
      "string",
      "punctuation.definition.string",
      "string punctuation.section.embedded source",
    ],
    "s",
  ],
  [["support"], "c"],
  [["meta.property-name"], "c"],
  [["variable"], "v"],
  [["variable.other"], ""],
  [["string.regexp", "source.regexp"], "s"],
  [
    ["constant.character.escape", "string.regexp constant.character.escape"],
    "t",
  ],
  [["support.constant", "support.variable", "meta.module-reference"], "c"],
  [["punctuation.definition.list.begin.markdown"], "v"],
  [["markup.heading", "markup.heading entity.name", "markup.raw"], "c"],
  [["markup.quote"], "t"],
  [
    [
      "markup.inserted",
      "meta.diff.header.to-file",
      "punctuation.definition.inserted",
    ],
    "t",
  ],
  [
    [
      "markup.deleted",
      "meta.diff.header.from-file",
      "punctuation.definition.deleted",
    ],
    "k",
  ],
  [["meta.diff.range"], "f"],
  [["meta.diff.header"], "c"],
  [["string.other.link", "markup.underline.link"], "s"],
];

const THEME: ThemeRegistration = {
  name: "aro",
  type: "light",
  fg: as("text"),
  bg: "transparent",
  settings: [
    { settings: { foreground: as("text"), background: "transparent" } },
    ...RULES.map(([scope, kind]) => ({
      scope,
      settings: { foreground: as(kind || "text") },
    })),
  ],
};

let highlighter: Promise<HighlighterCore> | undefined;

function load() {
  highlighter ??= createHighlighterCore({
    themes: [THEME],
    langs: [
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/jsx.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/jsonc.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/markdown.mjs"),
      import("shiki/langs/shellscript.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/toml.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/xml.mjs"),
      import("shiki/langs/rust.mjs"),
      import("shiki/langs/go.mjs"),
      import("shiki/langs/swift.mjs"),
      import("shiki/langs/ruby.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/c.mjs"),
      import("shiki/langs/cpp.mjs"),
      import("shiki/langs/powershell.mjs"),
      import("shiki/langs/ini.mjs"),
      import("shiki/langs/diff.mjs"),
      import("shiki/langs/dockerfile.mjs"),
      import("shiki/langs/make.mjs"),
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  return highlighter;
}

const letter = (color?: string) =>
  /^var\(--code-(\w)\)$/.exec(color ?? "")?.[1] ?? "";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * A file's text as each line's HTML, coloured (plain if its language is
 * unknown or it's very long). It's HTML rather than elements because a
 * file has thousands of coloured runs, and as elements each would cost its
 * weight twice over, in the page and in the data React sends to take the
 * page over. Runs of one colour are joined, and text in its own colour
 * isn't wrapped at all.
 */
export function highlight(path: string, text: string) {
  return kept(`${path}\0${text}`, () =>
    colour(kind(path).grammar ?? interpreter(text), text),
  );
}

/**
 * A Markdown code block's HTML, coloured by the language its fence names
 * (```ts, ```sh), or plain if it names none blob knows.
 */
export function highlightBlock(lang: string, text: string) {
  return kept(`\0${lang}\0${text}`, async () => {
    const known = (await load()).getLoadedLanguages();
    const name = lang.toLowerCase();
    const grammar = known.includes(name) ? name : kind(`.${name}`).grammar;
    return colour(grammar, text);
  });
}

function interpreter(text: string) {
  const first = /^#!(.*)/.exec(text)?.[1] ?? "";
  if (/\b(ba|z|da)?sh\b/.test(first)) return "shellscript";
  if (/\b(node|bun|deno)\b/.test(first)) return "javascript";
  if (/\bpython/.test(first)) return "python";
  if (/\bruby\b/.test(first)) return "ruby";
  return undefined;
}

const coloured = new Map<string, Promise<string[]>>();
const KEEP = 100;

function kept(key: string, make: () => Promise<string[]>) {
  const found = coloured.get(key);
  if (found) return found;
  const made = make();
  if (coloured.size >= KEEP) coloured.delete(coloured.keys().next().value!);
  coloured.set(key, made);
  return made;
}

async function colour(lang: string | undefined, text: string) {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");
  if (!lang || lines.length > MOST_LINES) return lines.map(escape);
  const { tokens } = (await load()).codeToTokens(lines.join("\n"), {
    lang,
    theme: "aro",
  });
  return tokens.map((line) => {
    let html = "";
    let open = "";
    for (const { content, color } of line) {
      const next = letter(color);
      if (next !== open) {
        if (open) html += "</span>";
        if (next) html += `<span class="${next}">`;
        open = next;
      }
      html += escape(content);
    }
    return open ? html + "</span>" : html;
  });
}
