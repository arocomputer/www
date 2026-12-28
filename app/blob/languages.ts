import type { LogoName } from "./components/logos";

/**
 * What blob knows about a file from its name: the language it's written in
 * (for the bar over it), the grammar that colours it (highlight.ts), and the
 * logo it's listed with, by name; the drawings are in components/logos.tsx,
 * apart, so the browser never downloads them. A file named for a tool
 * (package.json, wrangler.jsonc) takes that tool's logo but keeps its
 * language's name and colouring.
 */

/** A file's kind: its language's name, its grammar, and its logo; any may be missing. */
export type Kind = { name?: string; grammar?: string; logo?: LogoName };

const BY_EXTENSION: Record<string, Kind> = {
  "bun.lock": { name: "JSONC", grammar: "jsonc" },
  ts: { name: "TypeScript", grammar: "typescript", logo: "typescript" },
  mts: { name: "TypeScript", grammar: "typescript", logo: "typescript" },
  cts: { name: "TypeScript", grammar: "typescript", logo: "typescript" },
  tsx: { name: "TSX", grammar: "tsx", logo: "react" },
  js: { name: "JavaScript", grammar: "javascript", logo: "javascript" },
  mjs: { name: "JavaScript", grammar: "javascript", logo: "javascript" },
  cjs: { name: "JavaScript", grammar: "javascript", logo: "javascript" },
  jsx: { name: "JSX", grammar: "jsx", logo: "react" },
  json: { name: "JSON", grammar: "json", logo: "json" },
  jsonc: { name: "JSON", grammar: "jsonc", logo: "json" },
  css: { name: "CSS", grammar: "css", logo: "css" },
  md: { name: "Markdown", grammar: "markdown", logo: "markdown" },
  sh: { name: "Shell", grammar: "shellscript", logo: "gnubash" },
  bash: { name: "Shell", grammar: "shellscript", logo: "gnubash" },
  zsh: { name: "Shell", grammar: "shellscript", logo: "gnubash" },
  py: { name: "Python", grammar: "python", logo: "python" },
  toml: { name: "TOML", grammar: "toml", logo: "toml" },
  yml: { name: "YAML", grammar: "yaml", logo: "yaml" },
  yaml: { name: "YAML", grammar: "yaml", logo: "yaml" },
  html: { name: "HTML", grammar: "html", logo: "html5" },
  svg: { name: "SVG", grammar: "xml", logo: "svg" },
  xml: { name: "XML", grammar: "xml", logo: "xml" },
  plist: { name: "XML", grammar: "xml", logo: "xml" },
  rs: { name: "Rust", grammar: "rust", logo: "rust" },
  go: { name: "Go", grammar: "go", logo: "go" },
  swift: { name: "Swift", grammar: "swift", logo: "swift" },
  rb: { name: "Ruby", grammar: "ruby", logo: "ruby" },
  sql: { name: "SQL", grammar: "sql" },
  c: { name: "C", grammar: "c", logo: "c" },
  h: { name: "C", grammar: "c", logo: "c" },
  cpp: { name: "C++", grammar: "cpp", logo: "cplusplus" },
  cc: { name: "C++", grammar: "cpp", logo: "cplusplus" },
  hpp: { name: "C++", grammar: "cpp", logo: "cplusplus" },
  kt: { name: "Kotlin", logo: "kotlin" },
  lua: { name: "Lua", logo: "lua" },
  zig: { name: "Zig", logo: "zig" },
  wasm: { name: "WebAssembly", logo: "webassembly" },
  ps1: { name: "PowerShell", grammar: "powershell" },
  ini: { name: "INI", grammar: "ini" },
  diff: { name: "Diff", grammar: "diff", logo: "git" },
  patch: { name: "Diff", grammar: "diff", logo: "git" },
  Dockerfile: { name: "Dockerfile", grammar: "dockerfile", logo: "docker" },
  Makefile: { name: "Makefile", grammar: "make" },
  Brewfile: { name: "Ruby", grammar: "ruby", logo: "homebrew" },
  Gemfile: { name: "Ruby", grammar: "ruby", logo: "ruby" },
};

const TOOLS: [RegExp, LogoName][] = [
  [/^package(-lock)?\.json$/, "npm"],
  [/^(bun\.lockb?|bunfig\.toml|\.bun-version)$/, "bun"],
  [/^yarn\.lock$/, "yarn"],
  [/^pnpm-(lock|workspace)\.yaml$/, "pnpm"],
  [/^\.git(ignore|attributes|modules)$/, "git"],
  [/^next\.config\.\w+$/, "nextdotjs"],
  [/^eslint\.config\.\w+$|^\.eslintrc/, "eslint"],
  [/^\.prettier(rc|ignore)/, "prettier"],
  [/^wrangler\.(jsonc?|toml)$/, "cloudflareworkers"],
  [/^tsconfig(\.\w+)?\.json$/, "typescript"],
  [/^vite\.config\.\w+$/, "vite"],
  [/^deno\.jsonc?$/, "deno"],
  [/^\.env/, "dotenv"],
];

/** A file's kind, from its path. Workflows under .github/workflows take GitHub Actions' logo, and Ruby under Formula Homebrew's. */
export function kind(path: string): Kind {
  const name = path.split("/").pop()!;
  const extension = name.includes(".") ? name.split(".").pop()! : name;
  const found = BY_EXTENSION[name] ?? BY_EXTENSION[extension] ?? {};
  const tool =
    (/(^|\/)\.github\/workflows\/[^/]+\.ya?ml$/.test(path) &&
      ("githubactions" as const)) ||
    (/(^|\/)Formula\/[^/]+\.rb$/.test(path) && ("homebrew" as const)) ||
    TOOLS.find(([test]) => test.test(name))?.[1];
  return tool ? { ...found, logo: tool } : found;
}
