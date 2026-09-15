"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TerminalDemo } from "./terminal-demo";
import { SiteFrame } from "./site-frame";

const install =
  "curl -fsSL https://raw.githubusercontent.com/intuitums/e/main/install.sh | sh";
const capabilities = [
  {
    title: "Make changes in your repository",
    text: "Ask e to trace a bug, change an implementation, or add a test. It reads the relevant files, edits code, and runs shell commands. You review the diff and results in your existing workflow.",
  },
  {
    title: "Return to work without starting over",
    text: "Reopen a saved conversation or return to an earlier message to try another approach. The original branch stays in the history. Long sessions compact older context as you work.",
  },
  {
    title: "Use your models and tools",
    text: "Connect a provider account or a local model. Add project rules in AGENTS.md, save prompts you repeat, and extend e with tools written in your language. The core ships as one Rust binary.",
  },
];
const questions = [
  [
    "What do I need to run e?",
    "A terminal on macOS or Linux and access to a model. The installer supports ARM64 and x86-64. You do not need Rust unless you want to compile e from source.",
  ],
  [
    "Is e free?",
    "Yes. e is open source under the MIT license. You supply your own provider account, API key, or local model. Provider usage and subscription costs are separate.",
  ],
  [
    "Where does my data go?",
    "Saved sessions stay under ~/.e/sessions/. Model requests go to your selected provider and may include code and tool output. That provider's data policies apply.",
  ],
  [
    "Can e change files and run commands?",
    "Yes. Tools run with your user permissions, without a permission prompt by default. Directory trust controls loaded context, not execution. Use a container, VM, or OS sandbox when the task needs isolation.",
  ],
];
/** Product overview; detailed setup and reference material live in the guides. */
export function HomeContent() {
  const [copyState, setCopyState] = useState("");
  const copyReset = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(copyReset.current), []);

  /** Show success for three seconds after copying; each successful copy restarts the timer. */
  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(install);
      clearTimeout(copyReset.current);
      setCopyState("Copied");
      copyReset.current = setTimeout(() => setCopyState(""), 3000);
    } catch {
      clearTimeout(copyReset.current);
      setCopyState("Select the command to copy it");
    }
  }

  return (
    <SiteFrame>
      <section className="e-intro" aria-labelledby="intro">
        <h1 id="intro">An extensible coding agent for the terminal.</h1>
        <p>
          Work on your code with a hosted or local model. One Rust binary, with
          extensions in any language.
        </p>
        <div id="install" className="e-installer">
          <div className="e-install-heading">
            <span>Install</span>
            <Link href="/e/docs">Setup guide</Link>
          </div>
          <div className="e-install-command">
            <code>{install}</code>
            <button
              className="e-copy"
              onClick={copyInstall}
              aria-label="Copy install command"
              title={copyState || "Copy install command"}
              data-copied={copyState === "Copied"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {copyState === "Copied" ? (
                  <path d="m5 12 4 4L19 6" />
                ) : (
                  <>
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                  </>
                )}
              </svg>
            </button>
            {copyState && copyState !== "Copied" && (
              <span className="e-copy-error">{copyState}</span>
            )}
          </div>
        </div>
        <span className="e-visually-hidden" role="status">
          {copyState}
        </span>
      </section>
      <TerminalDemo />
      <section className="e-capabilities" aria-labelledby="working">
        <h2 id="working">What you can do with e</h2>
        <div className="e-capability-list">
          {capabilities.map(({ title, text }) => (
            <section className="e-capability" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </section>
      <section className="e-questions" aria-labelledby="faq">
        <h2 id="faq">FAQ</h2>
        <div className="e-faq">
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </SiteFrame>
  );
}
