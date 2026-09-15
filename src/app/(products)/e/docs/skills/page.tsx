import type { Metadata } from "next";
import Link from "next/link";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Skills / AI Agent Harness",
  description:
    "Keep reusable workflows in files that e reads when the task calls for them.",
  alternates: { canonical: "https://e.intuitum.sh/docs/skills" },
};

/** Practical guide to skills, matching the bundled e reference. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Skills"
      lead="Keep reusable workflows in files that e reads when the task calls for them."
      previous={{ href: "/e/docs/prompts", title: "Prompt templates" }}
      next={{ href: "/e/docs/packages", title: "Packages" }}
      sections={[
        {
          id: "create",
          title: "Write a skill",
          content: (
            <>
              <p>
                Create a directory under <code>~/.e/skills/</code> with a{" "}
                <code>SKILL.md</code> inside. The name and description tell e
                when the workflow is relevant.
              </p>
              <CodeBlock label="~/.e/skills/release/SKILL.md">
                {
                  "---\nname: release\ndescription: prepare a release of this repository\n---\nRun the release checks listed in the README.\nReview the changelog against the diff.\nReport failures before creating a tag."
                }
              </CodeBlock>
              <p>
                The model receives the name, description, and file path in its
                catalog. It reads the body with the ordinary read tool when the
                task matches, rather than carrying every workflow in context.
              </p>
            </>
          ),
        },
        {
          id: "invoke",
          title: "Choose when it loads",
          content: (
            <>
              <p>
                Type <code>$</code> in the composer to pick a skill yourself. To
                make a skill available only through that picker, add{" "}
                <code>disable-model-invocation: true</code> to its frontmatter.
                It will stay out of the model catalog.
              </p>
              <p>
                Descriptions can span multiple lines. e folds them into one line
                for the catalog and picker. Skill files are read when used, so
                updating a workflow does not require restarting e.
              </p>
            </>
          ),
        },
        {
          id: "scope",
          title: "Personal, project, and package skills",
          content: (
            <>
              <p>
                Keep personal skills in <code>~/.e/skills/</code> and shared
                repository skills in <code>.e/skills/</code>. Project skills
                load only after directory trust. A project skill shadows a
                global skill with the same name; a global skill shadows a
                package skill.
              </p>
              <p>
                Installed package skills appear with a <code>Package</code>{" "}
                label in the picker. See{" "}
                <Link href="/e/docs/packages">Packages</Link> to distribute a
                workflow with its prompts, extensions, or themes.
              </p>
              <CodeBlock label="Read the bundled reference">
                {"e docs skills"}
              </CodeBlock>
            </>
          ),
        },
      ]}
    />
  );
}
