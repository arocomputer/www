import type { ReactNode } from "react";

import { CodeBlock } from "./code-block";

/** Fenced blocks in the guides are labelled by their info string, not GitHub's class. */
const LABELS: Record<string, string> = {
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  json: "JSON",
  jsonl: "JSONL",
  toml: "TOML",
  js: "JavaScript",
  mjs: "JavaScript",
  ts: "TypeScript",
  rust: "Rust",
  md: "Markdown",
  markdown: "Markdown",
  yaml: "YAML",
};

/** The code behind a highlighted block, which is spans once rehype-highlight runs. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  const children = (node as { props?: { children?: ReactNode } } | null)?.props
    ?.children;
  return children === undefined ? "" : textOf(children);
}

/**
 * A markdown fenced block. The element MDX hands over carries the language on
 * its `code` child and the text (or the highlighter's spans) inside it; the
 * block needs the text separately to copy it exactly. A fence with no language
 * is an example: it gets no caption and no copy affordance.
 */
export function Pre({ children }: { children?: ReactNode }) {
  const code = Array.isArray(children) ? children[0] : children;
  const props = (
    code as { props?: { className?: string; children?: ReactNode } } | undefined
  )?.props;
  const language = /language-([\w-]+)/.exec(props?.className ?? "")?.[1] ?? "";
  return (
    <CodeBlock
      label={LABELS[language] ?? (language || undefined)}
      text={textOf(props?.children)}
    >
      {props?.children}
    </CodeBlock>
  );
}
