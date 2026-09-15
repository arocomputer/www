import type { Metadata } from "next";
import Link from "next/link";
import { DocArticle } from "./article";
import { Installer } from "../installer";
import { CodeBlock } from "./code-block";

export const metadata: Metadata = {
  title: "Intro / AI Agent Harness",
  description:
    "Install e, connect a model, and run your first task from the terminal.",
  alternates: { canonical: "https://e.intuitum.sh/docs" },
  openGraph: {
    title: "Intro / AI Agent Harness",
    description:
      "Install e, connect a model, and run your first task from the terminal.",
    url: "https://e.intuitum.sh/docs",
  },
};

/** Install e, connect a model, and run your first task from the terminal. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Getting started"
      lead="Install e, connect a model, and run your first task from the terminal."
      next={{ href: "/e/docs/models", title: "Models & providers" }}
      sections={[
        {
          id: "install",
          title: "Install",
          content: (
            <>
              <p>
                e supports macOS and glibc Linux on ARM64 and x86-64. Choose one
                installation method. The curl installer downloads the latest
                release, verifies its checksum, and installs the binary to
                <code> ~/.local/bin</code>.
              </p>
              <Installer />
              <p>
                npm and bun install the same native binary package. No install
                scripts or JavaScript runtime are needed to run e.
                Package-manager installs become available with the first
                package-enabled release.
              </p>
              <p>
                Prefer to install manually? Use the{" "}
                <a href="https://github.com/intuitums/e/releases">
                  release archives
                </a>
                .
              </p>
              <p>
                These guides follow current development. See the{" "}
                <Link href="/e/changelog">changelog</Link> for released changes,
                or run <code>e docs</code> for the reference bundled with your
                installed version.
              </p>
            </>
          ),
          subsections: [
            {
              id: "build-from-source",
              title: "Build from source",
              content: (
                <>
                  {" "}
                  <p>Install Rust, then run:</p>
                  <CodeBlock label="Build from source">
                    {"cargo install --git https://github.com/intuitums/e"}
                  </CodeBlock>
                </>
              ),
            },
          ],
        },
        {
          id: "update",
          title: "Update",
          content: (
            <>
              <p>
                Update with the method you used to install e. For a curl or
                release-archive installation, run <code>e update</code>. For a
                package-manager installation, use its command below. e leaves
                package-managed binaries to their package manager.
              </p>
              <CodeBlock label="npm">
                {"npm install -g @intuitums/e@latest"}
              </CodeBlock>
              <CodeBlock label="bun">
                {"bun add -g @intuitums/e@latest"}
              </CodeBlock>
              <CodeBlock label="brew">
                {"brew update && brew upgrade intuitums/tap/e"}
              </CodeBlock>
              <p>
                Check your installed version with <code>e --version</code>.
              </p>
            </>
          ),
        },
        {
          id: "preview-channels",
          title: "Try development builds",
          content: (
            <>
              <p>
                Stable is the default. Dev follows tested changes on main; beta
                is a selected candidate for the next release. Preview channels
                become available after their first publication.
              </p>
              <CodeBlock label="curl beta">
                {
                  "curl -fsSL https://e.intuitum.sh/install.sh | sh -s -- --channel beta"
                }
              </CodeBlock>
              <CodeBlock label="npm beta">
                {"npm install -g @intuitums/e@beta"}
              </CodeBlock>
              <CodeBlock label="bun beta">
                {"bun add -g @intuitums/e@beta"}
              </CodeBlock>
              <CodeBlock label="brew beta">
                {"brew install intuitums/tap/e-beta"}
              </CodeBlock>
              <p>
                For the latest development build, install{" "}
                <code>@intuitums/e@dev</code> with npm or bun. Dev builds use
                these package managers; curl and brew publish production and
                beta. Run <code>e-beta</code> or <code>e-dev</code>. These use
                separate settings and sessions under <code>~/.e-beta</code> and{" "}
                <code>~/.e-dev</code>; sign in separately. Updates stay within
                the installed channel.
              </p>
              <p>
                Curl and brew can keep production and beta installations side by
                side. npm and bun replace the installed version of the same
                package when you change tags. Reinstall{" "}
                <code>@intuitums/e@latest</code> to return to stable.
              </p>
              <p>
                For a specific version, pass <code>--version X.Y.Z</code> to the
                shell installer. Beta versions also need{" "}
                <code>--channel beta</code>. Use <code>e-beta doctor</code> to
                check the channel and source commit.
              </p>
              <p>
                Beta binaries live in the separate{" "}
                <a href="https://github.com/intuitums/e-beta/releases">
                  beta repository
                </a>
                . Reinstall an existing beta once to adopt its new update
                source. Dev deployments link to their npm package; production
                releases appear in the changelog.
              </p>
              <p>
                From an e checkout, run <code>./x dev /path/to/project</code> to
                try local changes, or <code>./x preview PR_NUMBER</code> to
                request an installable PR build. See the repository release
                guide for downloading the completed artifact.
              </p>
            </>
          ),
        },
        {
          id: "open-project",
          title: "Open a project",
          content: (
            <>
              <p>Start e in the directory you want it to work in.</p>
              <CodeBlock>{"cd your-project\ne"}</CodeBlock>
              <p>
                Review the directory trust prompt. Trust allows e to load the
                repository&apos;s instructions and resources.
              </p>
              <aside className="e-doc-note">
                <strong>Tools run as you.</strong>
                <p>
                  Directory trust is not a sandbox. Use a container or VM when
                  the task needs isolation.
                </p>
              </aside>
            </>
          ),
        },
        {
          id: "connect",
          title: "Connect a model",
          content: (
            <>
              <p>
                Type <code>/login</code> and follow the sign-in or API-key flow
                for your provider. Then open <code>/models</code> and select a
                model.
              </p>
              <p>
                For a local model, start Ollama or LM Studio before opening the
                model picker. See{" "}
                <Link href="/e/docs/models">Models & providers</Link> for
                endpoints and custom configuration.
              </p>
            </>
          ),
        },
        {
          id: "first-task",
          title: "Run your first task",
          content: (
            <>
              <p>
                Enter a question or describe a change. e can read files, edit
                code, and run shell commands.
              </p>
              <CodeBlock label="Example prompt">
                {
                  "Find the authentication entry point.\nExplain how a request reaches the session check."
                }
              </CodeBlock>
              <p>
                For an edit, name the behavior you want and the checks that
                should pass. Inspect the diff and test output before committing.
              </p>
              <p>
                <kbd>Ctrl</kbd> + <kbd>O</kbd> opens the transcript reader.
                Press <kbd>Esc</kbd> to return to the composer. <kbd>Ctrl</kbd>{" "}
                + <kbd>C</kbd> cancels active work.
              </p>
            </>
          ),
        },
        {
          id: "troubleshooting",
          title: "Troubleshooting",
          content: (
            <>
              <dl className="e-doc-definitions">
                <div>
                  <dt>Command not found</dt>
                  <dd>
                    For curl installs, add <code>~/.local/bin</code> to your
                    shell&apos;s PATH. For npm, bun, or brew, make sure that
                    package manager&apos;s executable directory is on PATH. Then
                    reopen the terminal.
                  </dd>
                </div>
                <div>
                  <dt>No models listed</dt>
                  <dd>
                    Connect a provider with <code>/login</code>. For a local
                    provider, check that its server is running, then reopen{" "}
                    <code>/models</code>.
                  </dd>
                </div>
                <div>
                  <dt>Need a format reference?</dt>
                  <dd>
                    Run <code>e docs</code> to list the guides bundled with the
                    binary.
                  </dd>
                </div>
              </dl>
            </>
          ),
        },
      ]}
    />
  );
}
