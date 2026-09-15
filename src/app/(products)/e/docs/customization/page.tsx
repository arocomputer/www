import type { Metadata } from "next";
import Link from "next/link";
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
      next={{ href: "/e/docs/instructions", title: "Instructions" }}
      previous={{ href: "/e/docs/automation", title: "Automation" }}
      sections={[
        {
          id: "instructions",
          title: "Project instructions",
          content: (
            <>
              <p>
                Keep personal rules in <code>~/.e/AGENTS.md</code> and
                repository rules in its own <code>AGENTS.md</code>. Nested
                instruction files apply when e works in their directory. Project
                instructions require directory trust.
              </p>
              <p>
                <Link href="/e/docs/instructions">
                  Set up personal and project instructions →
                </Link>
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
                command. Templates can accept arguments, and trusted
                repositories can share their own commands in{" "}
                <code>.e/prompts/</code>.
              </p>
              <p>
                <Link href="/e/docs/prompts">Write a prompt template →</Link>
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
                A skill is a workflow stored in a <code>SKILL.md</code> file. e
                advertises its description to the model and reads the
                instructions when needed. Use the <code>$</code> picker to
                choose a skill yourself.
              </p>
              <p>
                <Link href="/e/docs/skills">Create and share a skill →</Link>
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
              <p>
                <Link href="/e/docs/packages">
                  Install and share resources with packages →
                </Link>
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
