import type { Metadata } from "next";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Instructions / AI Agent Harness",
  description:
    "Give e your working rules, then add project-specific guidance where it belongs.",
  alternates: { canonical: "https://e.intuitum.sh/docs/instructions" },
};

/** Practical guide to instructions, matching the bundled e reference. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Instructions"
      lead="Give e your working rules, then add project-specific guidance where it belongs."
      previous={{ href: "/e/docs/customization", title: "Customization" }}
      next={{ href: "/e/docs/prompts", title: "Prompt templates" }}
      sections={[
        {
          id: "global",
          title: "Rules for every project",
          content: (
            <>
              <p>
                Save your personal instructions in <code>~/.e/AGENTS.md</code>.
                e includes this file in the system prompt for every project.
                Keep it about how you work: checks to run, changes that need
                discussion, and files to leave alone.
              </p>
              <CodeBlock label="~/.e/AGENTS.md">
                {
                  "Preserve unrelated edits.\nRun focused tests after changing behavior.\nAsk before adding dependencies."
                }
              </CodeBlock>
              <p>
                Instructions guide the model. They do not restrict the
                permissions of its tools.
              </p>
            </>
          ),
        },
        {
          id: "project",
          title: "Project instructions and trust",
          content: (
            <>
              <p>
                Put shared repository rules in <code>AGENTS.md</code> at the
                workspace root. e loads them after you trust the directory with{" "}
                <code>/trust</code>. An untrusted checkout cannot add its own
                instructions, skills, or prompt templates to your session.
              </p>
              <p>
                Describe the commands and conventions that someone working in
                this repository needs. Keep changing implementation details
                beside their code.
              </p>
              <p>
                Directory trust controls project context. It does not sandbox
                shell commands or file access.
              </p>
            </>
          ),
        },
        {
          id: "nested",
          title: "Rules for a subdirectory",
          content: (
            <>
              <p>
                A file such as <code>services/api/AGENTS.md</code> applies when
                a tool first reads, writes, edits, or searches a path beneath
                that directory. Nested instructions load only inside a trusted
                workspace, once per directory per session.
              </p>
              <p>
                e adds the nearest file last, making the most specific
                instructions available after their parent rules. Each
                instruction file is limited to 32 KiB.
              </p>
              <CodeBlock label="Read the bundled reference">
                {"e docs instructions"}
              </CodeBlock>
            </>
          ),
        },
      ]}
    />
  );
}
