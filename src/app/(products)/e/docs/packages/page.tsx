import type { Metadata } from "next";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Packages / AI Agent Harness",
  description:
    "Install and share extensions, skills, prompts, and themes in one directory.",
  alternates: { canonical: "https://e.intuitum.sh/docs/packages" },
};

/** Practical guide to packages, matching the bundled e reference. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Packages"
      lead="Install and share extensions, skills, prompts, and themes in one directory."
      previous={{ href: "/e/docs/skills", title: "Skills" }}
      sections={[
        {
          id: "shape",
          title: "What a package contains",
          content: (
            <>
              <p>
                A package is a Git repository or local directory with any of
                these folders. It needs no manifest.
              </p>
              <CodeBlock label="Package layout">
                {
                  "extensions/   executable extensions\nskills/       folders containing SKILL.md\nprompts/      Markdown templates\nthemes/       JSON palettes"
                }
              </CodeBlock>
              <p>
                Read a package before installing it. Extensions execute with
                your permissions, and its skills and prompts can direct the
                model. Pin a reviewed commit when you need the installed code to
                stay fixed.
              </p>
            </>
          ),
        },
        {
          id: "manage",
          title: "Install, update, and remove",
          content: (
            <>
              <CodeBlock label="In your shell">
                {
                  "e install ./my-package\ne packages\ne install\ne remove ./my-package"
                }
              </CodeBlock>
              <p>
                A local package is used in place. Removing it only forgets the
                entry. Git sources such as{" "}
                <code>git:github.com/owner/repo@ref</code> are cloned under{" "}
                <code>~/.e/packages/</code> and recorded in{" "}
                <code>~/.e/settings.json</code>. Removing a managed Git package
                deletes its clone.
              </p>
              <p>
                Run <code>e install</code> without a source to restore missing
                packages and update unpinned ones. Pinned Git refs are checked
                out again. Restart e or use <code>/reload</code> to load
                changes.
              </p>
              <p>
                Compiled packages can use{" "}
                <code>release:owner/repo/name@tag</code>. e selects the platform
                archive from the GitHub release and checks it against the
                release checksums.
              </p>
            </>
          ),
        },
        {
          id: "scope",
          title: "Try a package or share it with a team",
          content: (
            <>
              <CodeBlock label="Load a local package for one run">
                {"e --package ./my-package"}
              </CodeBlock>
              <p>
                <code>--package</code>, or <code>-P</code>, loads a package for
                the current run without recording it in settings. A trusted
                repository can also list Git or release sources in{" "}
                <code>.e/packages</code>, one per line. Run{" "}
                <code>e install</code> to install that list. Local directory
                entries are ignored there.
              </p>
              <p>
                Startup reports listed packages missing from disk without
                fetching them. Extensions and themes do not load directly from a
                repository just because you trust it; install that repository as
                a package to load them.
              </p>
              <p>
                For matching skill or prompt names, repository files take
                precedence over global files, then package files. Your global
                theme file also takes precedence over a package theme of the
                same name.
              </p>
              <CodeBlock label="Read the bundled reference">
                {"e docs packages"}
              </CodeBlock>
            </>
          ),
        },
      ]}
    />
  );
}
