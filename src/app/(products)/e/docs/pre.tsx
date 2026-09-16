import type { ReactNode } from "react";

import { CodeBlock } from "./code-block";

/** Fenced blocks in the guides keep the copy affordance the pages always had. */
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
  yaml: "YAML",
};

/** A markdown fenced block, labelled with its language instead of GitHub's class. */
export function Pre({ children }: { children?: ReactNode }) {
  const code = Array.isArray(children) ? children[0] : children;
  const props = (
    code as { props?: { className?: string; children?: ReactNode } } | undefined
  )?.props;
  const language = /language-([\w-]+)/.exec(props?.className ?? "")?.[1] ?? "";
  const text =
    typeof props?.children === "string"
      ? props.children
      : String(props?.children ?? "");
  return <CodeBlock label={LABELS[language] ?? "Shell"}>{text}</CodeBlock>;
}
