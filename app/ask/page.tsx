import { WebLink } from "@/components/link";
import Link from "next/link";
import type { Metadata } from "next";
import { Page } from "@/components/page";
import { Ask } from "@/app/assets/icons/ask";
import { Book } from "@/app/assets/icons/book";
import { Changelog } from "@/app/assets/icons/changelog";
import { GitHub } from "@/app/assets/icons/github";
import { BLOB_URL, GITHUB_URL } from "@/utils/site";
import { OneRequest } from "./components/server";
import { StartCollect } from "./components/dock";
import { Copyable } from "./components/copyable";
import { Install } from "./components/install";
import { Preview } from "./components/preview";
import { Worktree } from "./components/worktree";
import { Lockup } from "@/components/lockup";
import styles from "@/components/product.module.css";

export const metadata: Metadata = {
  title: "Ask - Subagents for your coding agent",
  description:
    "Subagents for your coding agent, on any model you choose. One request hands tasks to subagents that read, search and edit your project, and returns their answers.",
};

const REPO = `${GITHUB_URL}/ask`;
const INSTALL = "curl -fsSL https://get.aro.computer/ask/install.sh | sh";
// Ask's other installs, as its README gives them.
const BREW = "brew install arocomputer/tap/ask";
const NPM = "npm install -g @arocomputer/ask";

/**
 * Ask's page: what it is; a coding agent's terminal, tilted in 3D, playing a
 * session that uses it (components/preview.tsx); how to install it; and three
 * ideas, each a still technical drawing (components/still.tsx) with a short
 * paragraph under it. Every claim here
 * comes from Ask's README and docs; check them before changing one.
 */
export default function AskPage() {
  return (
    <Page back>
      <header className={styles.header}>
        <h1 className={styles.name}>
          <Lockup icon={Ask} color="var(--orange)">
            Ask
          </Lockup>
        </h1>
        <p className={styles.lede}>
          Subagents for your coding agent, on any model you choose. One request
          hands tasks to subagents that read, search and edit your project in
          the background, and returns their answers.
        </p>
      </header>

      <Preview />
      <Install command={INSTALL} />
      <p className={styles.note}>
        Then <code>ask settings</code> picks your providers and models. Also on{" "}
        <Copyable command={BREW}>Homebrew</Copyable> and{" "}
        <Copyable command={NPM}>npm</Copyable>.
      </p>

      <section className={styles.idea}>
        <OneRequest />
        <h2>One request, many subagents</h2>
        <p>
          Your agent sends Ask one JSON request with a list of tasks. Each task
          runs as its own subagent, on the model you pick for it. Ask talks to
          each model directly, through any provider in the models.dev catalog,
          your ChatGPT plan, or your own Claude Code.
        </p>
      </section>

      <section className={styles.idea}>
        <Worktree />
        <h2>Changes stay in their own worktree</h2>
        <p>
          A task that only reads gets no tool that can write or run a command. A
          task that writes can work in its own git worktree and branch, and its
          commands run in a sandbox that keeps them to that folder and away from
          your secrets. Every change it makes is listed.
        </p>
      </section>

      <section className={styles.idea}>
        <StartCollect />
        <h2>The first answer comes back first</h2>
        <p>
          With <code>wait</code>, <code>start</code> can return the first answer
          while the other tasks keep running. Your agent uses{" "}
          <code>collect</code> to pick up the remaining answers. Each subagent
          saves its progress after every step, so one stopped partway picks up
          where it left off.
        </p>
      </section>

      <footer className={styles.close}>
        <p>
          Ask is TypeScript, built on Ai.{" "}
          <Link href="/ask/docs/what-is-ask">
            <Book />
            Documentation
          </Link>{" "}
          covers setup and requests, and the{" "}
          <Link href="/ask/changelog">
            <Changelog />
            Changelog
          </Link>{" "}
          lists every release. The code is on{" "}
          <WebLink href={REPO}>
            <GitHub />
            GitHub
          </WebLink>
          . Released under the{" "}
          <WebLink href={`${BLOB_URL}/ask/LICENSE`}>Apache 2.0 License</WebLink>
          .
        </p>
      </footer>
    </Page>
  );
}
