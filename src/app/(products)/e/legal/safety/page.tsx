import type { Metadata } from "next";
import Link from "next/link";
import { LegalArticle } from "../legal-article";

export const metadata: Metadata = {
  title: "Safety / AI Agent Harness",
  description:
    "Understand what e can access, what leaves your machine, and what a trust decision means.",
  alternates: { canonical: "https://e.intuitum.sh/legal/safety" },
  openGraph: {
    title: "Safety / AI Agent Harness",
    description:
      "Understand what e can access, what leaves your machine, and what a trust decision means.",
    url: "https://e.intuitum.sh/legal/safety",
  },
};

/** Understand what e can access, what leaves your machine, and what a trust decision means. */
export default function GuidePage() {
  return (
    <LegalArticle
      title="Safety & privacy"
      lead="Understand what e can access, what leaves your machine, and what a trust decision means."
      sections={[
        {
          id: "execution",
          title: "Tool execution",
          content: (
            <>
              <p>
                e runs tools with your user permissions. It does not sandbox
                file edits or shell commands, and tool execution has no
                permission prompt by default.
              </p>
              <aside className="e-doc-note">
                <strong>Use isolation for untrusted work.</strong>
                <p>
                  Run e in a container, VM, or OS sandbox when it should not
                  have the same access as your shell.
                </p>
              </aside>
              <p>
                Keep work in version control and review diffs and test output.
                Avoid exposing credentials or directories the task does not
                need.
              </p>
            </>
          ),
        },
        {
          id: "trust",
          title: "Directory trust",
          content: (
            <>
              <p>
                Trust determines whether e loads a repository&apos;s
                instructions and resources. It is not a per-command approval
                system and does not constrain tool execution.
              </p>
              <p>
                Review project instructions, skills, and extensions before
                trusting an unfamiliar checkout.
              </p>
            </>
          ),
        },
        {
          id: "requests",
          title: "Model requests",
          content: (
            <>
              <p>
                Requests go to the provider you select. They can include
                conversation text, source files, and tool results used for the
                task. The provider&apos;s data-use and retention policies apply.
              </p>
              <p>
                A local endpoint sends model requests to the machine or network
                where you host that endpoint. Local inference does not prevent
                shell tools or extensions from making their own network
                requests.
              </p>
            </>
          ),
        },
        {
          id: "storage",
          title: "Local storage",
          content: (
            <>
              <dl className="e-doc-definitions">
                <div>
                  <dt>
                    <code>~/.e/auth.json</code>
                  </dt>
                  <dd>
                    Stored provider credentials. Do not commit or share this
                    file.
                  </dd>
                </div>
                <div>
                  <dt>
                    <code>~/.e/sessions/</code>
                  </dt>
                  <dd>Saved conversations, including tool activity.</dd>
                </div>
                <div>
                  <dt>HTML exports</dt>
                  <dd>
                    The active conversation branch. Review exports for private
                    code and data before sharing.
                  </dd>
                </div>
              </dl>
            </>
          ),
        },
        {
          id: "extensions",
          title: "Extensions",
          content: (
            <>
              <p>
                Extensions are executable programs, not isolated plugins. They
                run with the permissions of the e process. Review their source
                and only install code you trust.
              </p>
            </>
          ),
        },
        {
          id: "report",
          title: "Report a vulnerability",
          content: (
            <>
              <p>
                Use the{" "}
                <Link href="/e/legal/report-vulnerability">
                  vulnerability reporting page
                </Link>
                . Do not put credentials or sensitive project data in a public
                issue.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
