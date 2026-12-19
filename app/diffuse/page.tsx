import type { Metadata } from "next";
import Link from "next/link";
import { Install } from "@/app/ask/components/install";
import { Book } from "@/app/assets/icons/book";
import { Changelog } from "@/app/assets/icons/changelog";
import { Diffuse } from "@/app/assets/icons/diffuse";
import { GitHub } from "@/app/assets/icons/github";
import { WebLink } from "@/components/link";
import { Lockup } from "@/components/lockup";
import { Page } from "@/components/page";
import styles from "@/components/product.module.css";
import { BLOB_URL, GITHUB_URL } from "@/utils/site";
import { Microscope } from "./components/microscope";
import { Optics } from "./components/optics";
import { Session } from "./components/session";
import { Wheel } from "./components/wheel";

export const metadata: Metadata = {
  title: "Diffuse - A code reviewer you run yourself",
  description:
    "A code reviewer you run yourself. It follows a change into the code that depends on it, and reports what breaks on the line that caused it.",
};

const REPO = `${GITHUB_URL}/diffuse`;

/**
 * Diffuse's page: what it is; a terminal, tilted in 3D, in which a
 * coding agent has its work reviewed (components/session.tsx); how to install it; and three ideas, each
 * with a still drawing. Every claim here comes from Diffuse's README and
 * docs; check them before changing one.
 */
export default function DiffusePage() {
  return (
    <Page back>
      <header className={styles.header}>
        <h1 className={styles.name}>
          <Lockup icon={Diffuse} color="var(--blue)">
            Diffuse
          </Lockup>
        </h1>
        <p className={styles.lede}>
          A code reviewer you run yourself. It follows a change into the code
          that depends on it, and reports what breaks on the line that caused
          it.
        </p>
      </header>

      <Session />
      <Install command="brew install arocomputer/tap/diffuse" />
      <p className={`${styles.note} ${styles.center}`}>
        Then <code>diffuse login</code> connects a model, and{" "}
        <code>diffuse review</code> reviews your branch.
      </p>

      <section className={styles.idea}>
        <Optics />
        <h2>It follows a change to what it breaks</h2>
        <p>
          A change can look fine on its own and break a file nobody opened.
          Diffuse reads the change, then the code and tests that depend on it.
          Each finding goes on the changed line that caused it, and has to quote
          that line exactly. If Diffuse couldn&apos;t read the whole change, it
          says the review is partial.
        </p>
      </section>

      <section className={styles.idea}>
        <Wheel />
        <h2>You choose where your code goes</h2>
        <p>
          Use your ChatGPT plan, an API key, or a model on your own computer.
          Private keys and <code>.env</code> files are held back by default, and{" "}
          <code>--dry-run</code> shows what&apos;s in the review, what&apos;s
          held back and where it would go, before anything is sent. Diffuse
          sends no telemetry.
        </p>
      </section>

      <section className={styles.idea}>
        <Microscope />
        <h2>On your machine, or on every pull request</h2>
        <p>
          Review a branch before you push it, or let a machine you trust review
          pull requests as they open and comment on GitHub. When you push a fix,
          Diffuse checks its earlier findings again. It only reads your code; it
          never changes it.
        </p>
      </section>

      <footer className={styles.close}>
        <p>
          Diffuse runs on macOS and Linux, and needs Git and Bun.{" "}
          <Link href="/diffuse/docs/what-is-diffuse">
            <Book />
            Documentation
          </Link>{" "}
          covers setup and reviews, and the{" "}
          <Link href="/diffuse/changelog">
            <Changelog />
            changelog
          </Link>{" "}
          lists what’s new. The code is on{" "}
          <WebLink href={REPO}>
            <GitHub />
            GitHub
          </WebLink>
          . Released under the{" "}
          <WebLink href={`${BLOB_URL}/diffuse/LICENSE`}>
            Apache 2.0 license
          </WebLink>
          .
        </p>
      </footer>
    </Page>
  );
}
