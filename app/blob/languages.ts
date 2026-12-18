import {
  siBun,
  siC,
  siCloudflareworkers,
  siCplusplus,
  siCss,
  siDeno,
  siDocker,
  siDotenv,
  siEslint,
  siGit,
  siGithubactions,
  siGnubash,
  siGo,
  siHomebrew,
  siHtml5,
  siJavascript,
  siJson,
  siKotlin,
  siLua,
  siMarkdown,
  siNextdotjs,
  siNpm,
  siPnpm,
  siPrettier,
  siPython,
  siReact,
  siRuby,
  siRust,
  siSvg,
  siSwift,
  siToml,
  siTypescript,
  siVite,
  siWebassembly,
  siXml,
  siYaml,
  siYarn,
  siZig,
  type SimpleIcon,
} from "simple-icons";

/**
 * What blob knows about a file from its name: the language it's written in
 * (for the bar over it), the grammar that colours it (highlight.ts), and the
 * logo it's listed with. Logos are Simple Icons (CC0), and only these are
 * bundled. A file named for a tool (package.json, wrangler.jsonc) takes that
 * tool's logo but keeps its language's name and colouring.
 */

/** A file's kind: its language's name, its grammar, and its logo; any may be missing. */
export type Kind = { name?: string; grammar?: string; logo?: SimpleIcon };

const BY_EXTENSION: Record<string, Kind> = {
  "bun.lock": { name: "JSONC", grammar: "jsonc" },
  ts: { name: "TypeScript", grammar: "typescript", logo: siTypescript },
  mts: { name: "TypeScript", grammar: "typescript", logo: siTypescript },
  cts: { name: "TypeScript", grammar: "typescript", logo: siTypescript },
  tsx: { name: "TSX", grammar: "tsx", logo: siReact },
  js: { name: "JavaScript", grammar: "javascript", logo: siJavascript },
  mjs: { name: "JavaScript", grammar: "javascript", logo: siJavascript },
  cjs: { name: "JavaScript", grammar: "javascript", logo: siJavascript },
  jsx: { name: "JSX", grammar: "jsx", logo: siReact },
  json: { name: "JSON", grammar: "json", logo: siJson },
  jsonc: { name: "JSON", grammar: "jsonc", logo: siJson },
  css: { name: "CSS", grammar: "css", logo: siCss },
  md: { name: "Markdown", grammar: "markdown", logo: siMarkdown },
  sh: { name: "Shell", grammar: "shellscript", logo: siGnubash },
  bash: { name: "Shell", grammar: "shellscript", logo: siGnubash },
  zsh: { name: "Shell", grammar: "shellscript", logo: siGnubash },
  py: { name: "Python", grammar: "python", logo: siPython },
  toml: { name: "TOML", grammar: "toml", logo: siToml },
  yml: { name: "YAML", grammar: "yaml", logo: siYaml },
  yaml: { name: "YAML", grammar: "yaml", logo: siYaml },
  html: { name: "HTML", grammar: "html", logo: siHtml5 },
  svg: { name: "SVG", grammar: "xml", logo: siSvg },
  xml: { name: "XML", grammar: "xml", logo: siXml },
  plist: { name: "XML", grammar: "xml", logo: siXml },
  rs: { name: "Rust", grammar: "rust", logo: siRust },
  go: { name: "Go", grammar: "go", logo: siGo },
  swift: { name: "Swift", grammar: "swift", logo: siSwift },
  rb: { name: "Ruby", grammar: "ruby", logo: siRuby },
  sql: { name: "SQL", grammar: "sql" },
  c: { name: "C", grammar: "c", logo: siC },
  h: { name: "C", grammar: "c", logo: siC },
  cpp: { name: "C++", grammar: "cpp", logo: siCplusplus },
  cc: { name: "C++", grammar: "cpp", logo: siCplusplus },
  hpp: { name: "C++", grammar: "cpp", logo: siCplusplus },
  kt: { name: "Kotlin", logo: siKotlin },
  lua: { name: "Lua", logo: siLua },
  zig: { name: "Zig", logo: siZig },
  wasm: { name: "WebAssembly", logo: siWebassembly },
  ps1: { name: "PowerShell", grammar: "powershell" },
  ini: { name: "INI", grammar: "ini" },
  diff: { name: "Diff", grammar: "diff", logo: siGit },
  patch: { name: "Diff", grammar: "diff", logo: siGit },
  Dockerfile: { name: "Dockerfile", grammar: "dockerfile", logo: siDocker },
  Makefile: { name: "Makefile", grammar: "make" },
  Brewfile: { name: "Ruby", grammar: "ruby", logo: siHomebrew },
  Gemfile: { name: "Ruby", grammar: "ruby", logo: siRuby },
};

const TOOLS: [RegExp, SimpleIcon][] = [
  [/^package(-lock)?\.json$/, siNpm],
  [/^(bun\.lockb?|bunfig\.toml|\.bun-version)$/, siBun],
  [/^yarn\.lock$/, siYarn],
  [/^pnpm-(lock|workspace)\.yaml$/, siPnpm],
  [/^\.git(ignore|attributes|modules)$/, siGit],
  [/^next\.config\.\w+$/, siNextdotjs],
  [/^eslint\.config\.\w+$|^\.eslintrc/, siEslint],
  [/^\.prettier(rc|ignore)/, siPrettier],
  [/^wrangler\.(jsonc?|toml)$/, siCloudflareworkers],
  [/^tsconfig(\.\w+)?\.json$/, siTypescript],
  [/^vite\.config\.\w+$/, siVite],
  [/^deno\.jsonc?$/, siDeno],
  [/^\.env/, siDotenv],
];

/** A file's kind, from its path. Workflows under .github/workflows take GitHub Actions' logo, and Ruby under Formula Homebrew's. */
export function kind(path: string): Kind {
  const name = path.split("/").pop()!;
  const extension = name.includes(".") ? name.split(".").pop()! : name;
  const found = BY_EXTENSION[name] ?? BY_EXTENSION[extension] ?? {};
  const tool =
    (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(path) &&
      siGithubactions) ||
    (/(^|\/)Formula\/[^/]+\.rb$/.test(path) && siHomebrew) ||
    TOOLS.find(([test]) => test.test(name))?.[1];
  return tool ? { ...found, logo: tool } : found;
}

/**
 * A logo's colour, or undefined to draw it in the text's colour. Brands that
 * are black or white (Rust, Markdown, Next.js) would vanish on one of the two
 * backgrounds, so those take the text's colour instead of their own.
 */
export function shade({ hex }: SimpleIcon) {
  const [r, g, b] = [0, 2, 4].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return light < 0.03 || light > 0.85 ? undefined : `#${hex}`;
}
