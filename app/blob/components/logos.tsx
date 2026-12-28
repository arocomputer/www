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
import { kind } from "../languages";
import styles from "../blob.module.css";

/**
 * The drawings behind `FileMark` (icons.tsx). They're Simple Icons (CC0), and
 * only these are bundled. They stay out of icons.tsx and languages.ts, which
 * the browser loads: a drawing reaches the page once, as markup, from here.
 */
const LOGOS = {
  bun: siBun,
  c: siC,
  cloudflareworkers: siCloudflareworkers,
  cplusplus: siCplusplus,
  css: siCss,
  deno: siDeno,
  docker: siDocker,
  dotenv: siDotenv,
  eslint: siEslint,
  git: siGit,
  githubactions: siGithubactions,
  gnubash: siGnubash,
  go: siGo,
  homebrew: siHomebrew,
  html5: siHtml5,
  javascript: siJavascript,
  json: siJson,
  kotlin: siKotlin,
  lua: siLua,
  markdown: siMarkdown,
  nextdotjs: siNextdotjs,
  npm: siNpm,
  pnpm: siPnpm,
  prettier: siPrettier,
  python: siPython,
  react: siReact,
  ruby: siRuby,
  rust: siRust,
  svg: siSvg,
  swift: siSwift,
  toml: siToml,
  typescript: siTypescript,
  vite: siVite,
  webassembly: siWebassembly,
  xml: siXml,
  yaml: siYaml,
  yarn: siYarn,
  zig: siZig,
} satisfies Record<string, SimpleIcon>;

/** The name a file's kind gives its logo (languages.ts). */
export type LogoName = keyof typeof LOGOS;

/**
 * A logo's colour, or undefined to draw it in the text's colour. Brands that
 * are black or white (Rust, Markdown, Next.js) would vanish on one of the two
 * backgrounds, so those take the text's colour instead of their own.
 */
function shade({ hex }: SimpleIcon) {
  const [r, g, b] = [0, 2, 4].map((at) => {
    const c = parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return light < 0.03 || light > 0.85 ? undefined : `#${hex}`;
}

/**
 * Every logo the repository's files use, drawn once for the page to point
 * at (`FileMark`): a file list shows the same few logos over and over, and
 * some are a kilobyte of drawing each. A brand's colour is set on its drawing;
 * the rest take the mark's own (blob.module.css). Put it once around the pages.
 */
export function Logos({ paths }: { paths: string[] }) {
  const used = new Set(paths.flatMap((path) => kind(path).logo ?? []));
  return (
    <svg className={styles.logos} aria-hidden>
      {[...used].map((name) => {
        const colour = shade(LOGOS[name]);
        return (
          <symbol key={name} id={`logo-${name}`} viewBox="0 0 24 24">
            <path
              d={LOGOS[name].path}
              style={
                colour
                  ? { fill: `color-mix(in oklab, ${colour} 84%, var(--ink))` }
                  : undefined
              }
            />
          </symbol>
        );
      })}
    </svg>
  );
}
