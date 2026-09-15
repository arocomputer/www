import type { Metadata } from "next";
import Link from "next/link";
import { DocArticle } from "./article";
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
                The installer supports macOS and Linux on ARM64 and x86-64. It
                downloads the release for your platform, verifies its checksum,
                and installs the binary to <code>~/.local/bin</code>.
              </p>
              <CodeBlock>
                {"curl -fsSL https://e.intuitum.sh/install.sh | sh"}
              </CodeBlock>
              <p>
                Prefer to install manually? Use the{" "}
                <a href="https://github.com/intuitums/e/releases">
                  release archives
                </a>
                . To build from source, install Rust and run:
              </p>
              <p>
                These guides follow current development. See the{" "}
                <Link href="/e/changelog">changelog</Link> for released changes,
                or run <code>e docs</code> for the reference bundled with your
                installed version.
              </p>
              <CodeBlock label="Build from source">
                {"cargo install --git https://github.com/intuitums/e"}
              </CodeBlock>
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
                    Add <code>~/.local/bin</code> to your shell&apos;s PATH,
                    then reopen the terminal.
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
