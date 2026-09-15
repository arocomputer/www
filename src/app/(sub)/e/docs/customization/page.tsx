import type { Metadata } from "next";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Customize / AI Agent Harness",
  description:
    "Keep your instructions, reusable prompts, skills, and themes in files under ~/.e/.",
  alternates: { canonical: "https://e.intuitum.sh/docs/customization" },
  openGraph: {
    title: "Customize / AI Agent Harness",
    description:
      "Keep your instructions, reusable prompts, skills, and themes in files under ~/.e/.",
    url: "https://e.intuitum.sh/docs/customization",
  },
};

/** Keep your instructions, reusable prompts, skills, and themes in files under ~/.e/. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Customization"
      lead="Keep your instructions, reusable prompts, skills, and themes in files under ~/.e/."
      next={{ href: "/e/docs/automation", title: "Automation" }}
      previous={{ href: "/e/docs/sessions", title: "Sessions" }}
      sections={[
        {
          id: "instructions",
          title: "Project instructions",
          content: (
            <>
              <p>
                Write rules shared across your projects in{" "}
                <code>~/.e/AGENTS.md</code>. A trusted repository can add its
                own <code>AGENTS.md</code>.
              </p>
              <CodeBlock label="AGENTS.md">
                {
                  "Run the relevant tests after changing behavior.\nPreserve unrelated edits in the working tree.\nAsk before adding a dependency."
                }
              </CodeBlock>
              <p>
                Nested <code>AGENTS.md</code> files apply when e works with
                paths in that directory. This lets different parts of a
                repository carry their own instructions.
              </p>
            </>
          ),
        },
        {
          id: "prompts",
          title: "Reusable prompts",
          content: (
            <>
              <p>
                A Markdown file in <code>~/.e/prompts/</code> becomes a slash
                command. Save the following as <code>review.md</code>, then type{" "}
                <code>/review</code>.
              </p>
              <CodeBlock label="~/.e/prompts/review.md">
                {
                  "Review the current diff.\nLook for bugs and missing tests.\nExplain your findings before changing files."
                }
              </CodeBlock>
              <p>
                Templates can accept arguments. They are read when used, so
                editing the file updates the next invocation.
              </p>
            </>
          ),
        },
        {
          id: "skills",
          title: "Skills",
          content: (
            <>
              <p>
                A skill is a directory containing a <code>SKILL.md</code> file.
                Its description appears in the model&apos;s catalog; the full
                instructions load when the task needs them.
              </p>
              <CodeBlock label="~/.e/skills/release/SKILL.md">
                {
                  "---\nname: release\ndescription: how to prepare a release of this project\n---\nRun the release checks.\nReview the changelog before creating a tag."
                }
              </CodeBlock>
              <p>
                Use the <code>$</code> picker to insert a skill yourself.
                Trusted repositories can keep project-local skills in{" "}
                <code>.e/skills/</code>.
              </p>
            </>
          ),
        },
        {
          id: "appearance",
          title: "Themes and keybindings",
          content: (
            <>
              <p>
                Theme files live in <code>~/.e/themes/</code>. e renders its
                menus and extension UI through the same theme. Composer
                shortcuts can be overridden in{" "}
                <code>~/.e/keybindings.json</code>.
              </p>
              <CodeBlock label="Built-in guides">
                {"e docs themes\ne docs keybindings"}
              </CodeBlock>
              <p>
                Use <code>/reload</code> after changing keybindings. Prompt
                templates and skills are read when used.
              </p>
            </>
          ),
        },
        {
          id: "extensions",
          title: "Executable extensions",
          content: (
            <>
              <p>
                Extensions run as separate processes and exchange JSON lines
                with e. They can register tools, commands, and hooks, and
                request UI that e renders through the theme.
              </p>
              <p>
                Write an extension in any language that can read stdin and write
                stdout. Extensions execute with your permissions, so review
                their code before installing them.
              </p>
              <CodeBlock>{"e docs extensions"}</CodeBlock>
            </>
          ),
        },
      ]}
    />
  );
}
