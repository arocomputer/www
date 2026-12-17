import { WebLink } from "@/components/link";
import Link from "next/link";
import type { Metadata } from "next";
import { Ai } from "@/app/assets/icons/ai";
import { Changelog } from "@/app/assets/icons/changelog";
import { Book } from "@/app/assets/icons/book";
import { GitHub } from "@/app/assets/icons/github";
import { Copyable } from "@/app/ask/components/copyable";
import { Install } from "@/app/ask/components/install";
import { Page } from "@/components/page";
import { GITHUB_URL } from "@/utils/site";
import { Socket } from "./components/socket";
import { Turret } from "./components/turret";
import { Satellite } from "./components/satellite";
import { Editor } from "./components/editor";
import styles from "@/components/product.module.css";

export const metadata: Metadata = {
  title: "Ai - The building blocks for AI",
  description:
    "A TypeScript toolkit for streaming text, calling tools and getting structured answers from language models. Runs on Bun and Node.js.",
};

const REPO = `${GITHUB_URL}/ai`;

export default function AiPage() {
  return (
    <Page back>
      <header className={styles.header}>
        <h1 className={styles.name}>
          <Ai className={styles.ai} />
          Ai
        </h1>
        <p className={styles.lede}>
          The building blocks for AI. A TypeScript toolkit for streaming text,
          calling tools and getting structured answers from language models.
        </p>
      </header>

      <Editor />
      <Install command="bun add @arocomputer/ai" />
      <p className={`${styles.note} ${styles.center}`}>
        Or install with{" "}
        <Copyable command="npm install @arocomputer/ai">npm</Copyable>.
      </p>

      <section className={styles.idea}>
        <Socket />
        <h2>One API, many providers</h2>
        <p>
          Switch between OpenAI, Anthropic and a compatible local server by
          changing the connection. The same code sends messages and streams
          replies. Check the{" "}
          <WebLink href="https://models.dev">models.dev</WebLink> catalog for
          tool support, context limits and pricing.
        </p>
      </section>

      <section className={styles.idea}>
        <Turret />
        <h2>Give models tools</h2>
        <p>
          Let a model search a codebase, look up an order or query a database.
          Ai checks the entire batch of tool calls before returning it. Your app
          decides which calls to allow, how to run them and what to share with
          the model.
        </p>
      </section>

      <section className={styles.idea}>
        <Satellite />
        <h2>Built for reliability</h2>
        <p>
          Set a deadline, cap response sizes and check why a reply ended. With{" "}
          <WebLink href={`${REPO}/blob/main/examples/retry.ts`}>
            retries enabled
          </WebLink>
          , Ai can try again after a temporary failure. Once your app receives
          text, Ai stops retrying so a broken stream won’t replay words the user
          has already seen.
        </p>
      </section>

      <footer className={styles.close}>
        <p>
          Ai runs on Bun and Node.js 24+ with no runtime dependencies.{" "}
          <Link href="/ai/docs/what-is-ai">
            <Book />
            Documentation
          </Link>{" "}
          covers setup, providers and tools. See the{" "}
          <Link href="/ai/changelog">
            <Changelog />
            changelog
          </Link>{" "}
          for release notes and the source on{" "}
          <WebLink href={REPO}>
            <GitHub />
            GitHub
          </WebLink>
          . Released under the{" "}
          <WebLink href={`${REPO}/blob/main/LICENSE`}>
            Apache 2.0 license
          </WebLink>
          .
        </p>
      </footer>
    </Page>
  );
}
