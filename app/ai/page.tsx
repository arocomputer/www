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
import { BLOB_URL, GITHUB_URL } from "@/utils/site";
import { Terminal } from "./components/terminal";
import { Bench } from "./components/bench";
import { Panel } from "./components/panel";
import { Editor } from "./components/editor";
import { Lockup } from "@/components/lockup";
import styles from "@/components/product.module.css";

export const metadata: Metadata = {
  title: "Ai - The building blocks for AI",
  description:
    "A toolkit for streaming text, calling tools and getting structured answers from language models, in TypeScript and Go.",
};

const REPO = `${GITHUB_URL}/ai`;

/**
 * Ai's page: what it is, an editor running a chat script against two
 * providers, how to install it, and three ideas, each with a still drawing.
 * Every claim here comes from Ai's docs (app/ai/docs/articles); check them
 * before changing one.
 */
export default function AiPage() {
  return (
    <Page back>
      <header className={styles.header}>
        <h1 className={styles.name}>
          <Lockup icon={Ai} color="var(--yellow)">
            Ai
          </Lockup>
        </h1>
        <p className={styles.lede}>
          The building blocks for AI. A toolkit in TypeScript and Go for
          streaming text, calling tools and getting structured answers from
          language models, through OpenAI, Anthropic, Gemini, OpenRouter, Azure,
          Bedrock or a server on your own machine.
        </p>
      </header>

      <Editor />
      <Install command="bun add @arocomputer/ai" />
      <p className={`${styles.note} ${styles.center}`}>
        Or install with{" "}
        <Copyable command="npm install @arocomputer/ai">npm</Copyable>, or for{" "}
        <Copyable command="go get aro.computer/ai">Go</Copyable>.
      </p>

      <section className={styles.idea}>
        <Terminal />
        <h2>Your users bring their own plan</h2>
        <p>
          Let each person connect the account they already pay for: their{" "}
          <Link href="/ai/docs/chatgpt">ChatGPT plan</Link>, Ollama Cloud or
          OpenRouter. Each user signs in with their own account, and your app
          keeps the credentials apart from prompts, transcripts and logs.
        </p>
      </section>

      <section className={styles.idea}>
        <Bench />
        <h2>Probe a model before you depend on it</h2>
        <p>
          A model&apos;s listing says what it should support.{" "}
          <Link href="/ai/docs/evaluate">A probe</Link> checks what it actually
          does: whether its stream matches its final reply, whether it picks the
          right tool with the right arguments, and whether it recovers after a
          tool reports an error. Probes use made-up inputs and never run your
          tools.
        </p>
      </section>

      <section className={styles.idea}>
        <Panel />
        <h2>Built for reliability</h2>
        <p>
          Set a deadline, cap response sizes and check why a reply ended. With{" "}
          <WebLink href={`${BLOB_URL}/ai/test/consumer/retry.ts`}>
            retries enabled
          </WebLink>
          , Ai can try again after a temporary failure. Once your app receives
          text, Ai stops retrying so a broken stream won’t replay words the user
          has already seen.
        </p>
      </section>

      <footer className={styles.close}>
        <p>
          Ai runs on Bun, Node.js 24+ and Go 1.27+ with no runtime dependencies.{" "}
          <Link href="/ai/docs/what-is-ai">
            <Book />
            Documentation
          </Link>{" "}
          covers setup, providers and tools. See the{" "}
          <Link href="/ai/changelog">
            <Changelog />
            Changelog
          </Link>{" "}
          for release notes and the source on{" "}
          <WebLink href={REPO}>
            <GitHub />
            GitHub
          </WebLink>
          . Released under the{" "}
          <WebLink href={`${BLOB_URL}/ai/LICENSE`}>Apache 2.0 License</WebLink>.
        </p>
      </footer>
    </Page>
  );
}
