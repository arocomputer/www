import type { Metadata } from "next";
import Link from "next/link";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Prompt templates / AI Agent Harness",
  description:
    "Turn a prompt you use often into a slash command, with arguments when you need them.",
  alternates: { canonical: "https://e.intuitum.sh/docs/prompts" },
};

/** Practical guide to prompt templates, matching the bundled e reference. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Prompt templates"
      lead="Turn a prompt you use often into a slash command, with arguments when you need them."
      previous={{ href: "/e/docs/instructions", title: "Instructions" }}
      next={{ href: "/e/docs/skills", title: "Skills" }}
      sections={[
        {
          id: "create",
          title: "Create a command",
          content: (
            <>
              <p>
                Save a Markdown file in <code>~/.e/prompts/</code>. Its filename
                becomes the command: <code>review.md</code> gives you{" "}
                <code>/review</code>. The optional description appears in the
                slash picker.
              </p>
              <CodeBlock label="~/.e/prompts/review.md">
                {
                  "---\ndescription: review a diff for bugs\nargument-hint: [path]\n---\nReview ${1:-the current diff} for bugs and missing tests.\nExplain findings before changing files."
                }
              </CodeBlock>
              <p>
                Type <code>/review</code> to use the default, or supply a path.
                e reads templates when you use them, so edits apply to the next
                invocation.
              </p>
            </>
          ),
        },
        {
          id: "arguments",
          title: "Pass arguments",
          content: (
            <>
              <CodeBlock label="In the composer">
                {'/review src/main.rs\n/review "src/my module.rs"'}
              </CodeBlock>
              <p>
                Quoted text stays one argument. Use <code>$1</code> through{" "}
                <code>$9</code> for positional arguments and <code>$@</code> or{" "}
                <code>$ARGUMENTS</code> for all arguments.{" "}
                <code>{"${1:-default}"}</code> supplies a fallback, and{" "}
                <code>{"${@:2}"}</code> includes arguments from the second
                onward.
              </p>
              <p>
                Substitution produces the prompt submitted to the model. Choose
                defaults that make the command useful without arguments.
              </p>
            </>
          ),
        },
        {
          id: "share",
          title: "Share project commands",
          content: (
            <>
              <p>
                Trusted repositories can add templates in{" "}
                <code>.e/prompts/</code>. Installed packages contribute a{" "}
                <code>prompts/</code> directory too. If names match, the
                repository template takes precedence over your global template,
                which takes precedence over a package template.
              </p>
              <p>
                Use a template for a prompt you invoke yourself. Use a{" "}
                <Link href="/e/docs/skills">skill</Link> for a workflow the
                model can discover when a task matches.
              </p>
              <CodeBlock label="Read the bundled reference">
                {"e docs prompt-templates"}
              </CodeBlock>
            </>
          ),
        },
      ]}
    />
  );
}
