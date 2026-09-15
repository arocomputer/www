import type { Metadata } from "next";
import { DocArticle } from "../article";

export const metadata: Metadata = {
  title: "Sessions / AI Agent Harness",
  description:
    "Resume a conversation, try a different branch, or carry your work into a new session.",
  alternates: { canonical: "https://e.intuitum.sh/docs/sessions" },
  openGraph: {
    title: "Sessions / AI Agent Harness",
    description:
      "Resume a conversation, try a different branch, or carry your work into a new session.",
    url: "https://e.intuitum.sh/docs/sessions",
  },
};

/** Resume a conversation, try a different branch, or carry your work into a new session. */
export default function GuidePage() {
  return (
    <DocArticle
      title="Sessions"
      lead="Resume a conversation, try a different branch, or carry your work into a new session."
      next={{ href: "/e/docs/customization", title: "Customization" }}
      previous={{ href: "/e/docs/models", title: "Models & providers" }}
      sections={[
        {
          id: "resume",
          title: "Resume work",
          content: (
            <>
              <p>
                Saved conversations live under <code>~/.e/sessions/</code>. Use{" "}
                <code>/resume</code> to choose a session and continue it.
              </p>
              <p>
                A session contains messages and tool activity. Treat its files
                as project data, especially if tools have read private source or
                configuration.
              </p>
            </>
          ),
        },
        {
          id: "branch",
          title: "Branch or fork",
          content: (
            <>
              <p>
                <code>/tree</code> returns to an earlier message in the same
                session. From there you can try another approach while keeping
                the original branch in its history.
              </p>
              <p>
                <code>/fork</code> creates a separate session file seeded from
                the current conversation. Use it when the next task deserves its
                own history.
              </p>
              <div
                className="e-branch-example"
                role="img"
                aria-label="A starting task splits into an original approach and a second approach. Both branches remain in history."
              >
                <span>Starting task</span>
                <div>
                  <span>Original approach</span>
                  <span>Second approach</span>
                </div>
              </div>
              <p>
                Branching changes the conversation, not the working directory.
                It does not undo edits made by tools. Use Git to inspect or
                restore file changes.
              </p>
            </>
          ),
        },
        {
          id: "context",
          title: "Manage context",
          content: (
            <>
              <p>
                When the model&apos;s context fills up, e summarizes older
                messages to make room. Run <code>/compact</code> to request that
                summary yourself.
              </p>
              <p>
                Compaction is part of the agent loop. It does not require you to
                restart the task. Use <code>/usage</code> to inspect recorded
                model usage for the session.
              </p>
            </>
          ),
        },
        {
          id: "export",
          title: "Export a conversation",
          content: (
            <>
              <p>
                <code>/export</code> saves the active branch as an HTML page.
                Review the export before sharing it: source code and tool output
                can appear alongside the conversation.
              </p>
            </>
          ),
        },
        {
          id: "commands",
          title: "Session commands",
          content: (
            <>
              <dl className="e-doc-definitions">
                <div>
                  <dt>
                    <code>/resume</code>
                  </dt>
                  <dd>Reopen a saved session.</dd>
                </div>
                <div>
                  <dt>
                    <code>/tree</code>
                  </dt>
                  <dd>Return to an earlier message and branch in place.</dd>
                </div>
                <div>
                  <dt>
                    <code>/fork</code>
                  </dt>
                  <dd>Continue in a separate session file.</dd>
                </div>
                <div>
                  <dt>
                    <code>/compact</code>
                  </dt>
                  <dd>Summarize older context.</dd>
                </div>
                <div>
                  <dt>
                    <code>/usage</code>
                  </dt>
                  <dd>Inspect recorded model usage.</dd>
                </div>
                <div>
                  <dt>
                    <code>/export</code>
                  </dt>
                  <dd>Save the active branch as HTML.</dd>
                </div>
              </dl>
            </>
          ),
        },
      ]}
    />
  );
}
