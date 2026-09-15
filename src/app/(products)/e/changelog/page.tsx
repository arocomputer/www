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
            <time dateTime="2026-09-09">September 9, 2026</time>
          </div>
          <div>
            <h1 id="v0-0-1">0.0.1</h1>
            <p>The first release of e for macOS and Linux.</p>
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
