import type { Metadata } from "next";
import Link from "next/link";
import { DocArticle } from "../article";
import { CodeBlock } from "../code-block";

export const metadata: Metadata = {
  title: "Automation / AI Agent Harness",
  description:
    "Run a single task from a script, exchange JSON lines, or embed e in a Rust application.",
  alternates: { canonical: "https://e.intuitum.sh/docs/automation" },
  openGraph: {
    title: "Automation / AI Agent Harness",
    description:
      "Run a single task from a script, exchange JSON lines, or embed e in a Rust application.",
    url: "https://e.intuitum.sh/docs/automation",
  },
};

/** Run a single task from a script, exchange JSON lines, or embed e in a Rust application. */
export default function GuidePage() {
  return (
    <DocArticle
      previous={{ href: "/e/docs/sessions", title: "Sessions" }}
      title="Automation"
      lead="Run a single task from a script, exchange JSON lines, or embed e in a Rust application."
      next={{ href: "/e/docs/customization", title: "Customization" }}
      sections={[
        {
          id: "one-turn",
          title: "Run one turn",
          content: (
            <>
              <p>
                <code>e -p</code> runs without the terminal interface and prints
                the response as it streams. Supply a prompt as an argument, or
                through stdin when there is no prompt argument.
              </p>
              <CodeBlock>
                {
                  'e -p "Explain what this repository does"\ne -p --no-tools "Draft a release checklist"'
                }
              </CodeBlock>
              <p>
                The exit status is <code>0</code> for a completed turn,{" "}
                <code>1</code> for an error or interrupted turn, and{" "}
                <code>2</code> for a usage error. Warnings and errors go to
                stderr.
              </p>
            </>
          ),
        },
        {
          id: "stream",
          title: "Read structured events",
          content: (
            <>
              <p>
                Add <code>--json</code> to receive each session event as a JSON
                line, followed by a final result object. Consumers should ignore
                unknown event types so additive events do not break the
                integration.
              </p>
              <CodeBlock>
                {'e -p --json "Explain the test structure"'}
              </CodeBlock>
            </>
          ),
        },
        {
          id: "rpc",
          title: "Use the RPC process",
          content: (
            <>
              <p>
                <code>e rpc</code> reads sequential JSONL requests from stdin
                and writes one response per request to stdout. Extensions
                initialize once for the process; each request gets a fresh
                agent.
              </p>
              <CodeBlock>{"e rpc"}</CodeBlock>
              <CodeBlock label="Request">
                {
                  '{"id":"overview","prompt":"Summarize this project","tool_mode":"none","save":false}'
                }
              </CodeBlock>
              <p>
                Responses include the request ID, final output, usage, tool
                counts, and any error. Requests stay active through automatic
                compaction and continuation.
              </p>
              <p>
                RPC requests are memory-only unless <code>save</code> is
                explicitly <code>true</code>. See <code>e docs automation</code>{" "}
                for the complete request and response fields.
              </p>
            </>
          ),
        },
        {
          id: "sdk",
          title: "Embed with Rust",
          content: (
            <>
              <p>
                The Rust SDK exposes sessions and streamed turns in-process. Use
                it when your application needs to own the session lifecycle
                without speaking the RPC protocol.
              </p>
              <CodeBlock>{"e docs sdk"}</CodeBlock>
            </>
          ),
        },
        {
          id: "permissions",
          title: "Limit access",
          content: (
            <>
              <p>
                Automation uses the same tool permissions as interactive e. Use{" "}
                <code>--no-tools</code> to disable tools and{" "}
                <code>--no-extensions</code> when extensions should not start.
                Use an OS sandbox, container, or VM to restrict filesystem and
                network access.
              </p>
              <p>
                Read <Link href="/e/legal/safety">Safety & privacy</Link> before
                running tasks against sensitive projects.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
