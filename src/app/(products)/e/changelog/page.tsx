import type { Metadata } from "next";
import { PageFrame } from "../page-frame";
import "./changelog.css";

export const metadata: Metadata = {
  title: "Changelog / AI Agent Harness",
  description: "Published releases and improvements to e.",
  alternates: { canonical: "https://e.intuitum.sh/changelog" },
};

/** Curated product changes; released entries follow the published GitHub release. */
export default function ChangelogPage() {
  return (
    <PageFrame>
      <article className="e-changelog">
        <section aria-labelledby="v0-0-1">
          <div className="e-changelog-meta">
            <a href="https://github.com/intuitums/e/releases/tag/v0.0.1">
              0.0.1
            </a>
            <time dateTime="2026-09-09">September 9, 2026</time>
          </div>
          <div>
            <h1 id="v0-0-1">A coding agent for your terminal</h1>
            <p>
              The first release of e runs on macOS and Linux. Connect a hosted
              or local model, work in a repository, and save conversations you
              can resume or branch later.
            </p>
            <h2>New features</h2>
            <ul>
              <li>
                Use hosted or local models, with supported subscription sign-in
                and API keys.
              </li>
              <li>
                Resume conversations, branch from earlier prompts, and steer an
                active turn with another message.
              </li>
              <li>
                Attach images, inspect full tool output with Ctrl+O, and run
                shell commands from the composer with <code>!</code>.
              </li>
              <li>
                Customize instructions, prompt templates, skills, themes, and
                keybindings under <code>~/.e/</code>.
              </li>
              <li>
                Add tools, commands, and hooks through executable extensions.
                Use JSONL RPC for automation.
              </li>
              <li>
                Install checksum-verified binaries for ARM64 and x86-64, and
                update with <code>e update</code>.
              </li>
            </ul>
            <h2>Improvements</h2>
            <ul>
              <li>
                Tool calls show live output, outcome counts, and edit
                statistics. Full write content stays in the tool-output reader.
              </li>
              <li>
                Markdown supports highlighted code, tables, task lists, and
                terminal links. The composer wraps drafts and collapses large
                pastes.
              </li>
              <li>
                Provider retries explain the cause and wait time. Quota and
                billing failures stop without retrying.
              </li>
            </ul>
            <h2>Fixes</h2>
            <ul>
              <li>
                Resuming a session follows the selected branch and retains
                interrupted replies. Torn final records can be recovered.
              </li>
              <li>
                Shell commands enforce timeouts and stop their process groups.
                Edits reject stale file observations.
              </li>
              <li>
                Extension crashes cannot leave calls waiting indefinitely, and
                exit paths restore terminal modes.
              </li>
              <li>
                Security: model output and extension notices cannot inject
                terminal controls. Diagnostics omit credentials, and pasted API
                keys stay out of prompt history.
              </li>
            </ul>
            <p>
              <a href="https://github.com/intuitums/e/releases/tag/v0.0.1">
                Release notes and downloads
              </a>
            </p>
          </div>
        </section>
      </article>
    </PageFrame>
  );
}
