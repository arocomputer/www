import type { Metadata } from "next";
import Link from "next/link";
import { Page } from "@/components/page";
import { Blocks } from "./_notFound/blocks";
import styles from "./_notFound/notFound.module.css";

export const metadata: Metadata = { title: "Nothing lives here" };

/**
 * Any address the site doesn't have: a short note and a way home, set a
 * little below the middle of the window, under where the blocks rain in,
 * over a pile of 404 blocks to pick up and throw (see _notFound/blocks.tsx).
 * No back link; the homepage link is the way out. The folder's underscore
 * keeps Next.js from reading it as a route.
 */
export default function NotFound() {
  return (
    <Page back={false} bare>
      <div className={styles.message}>
        <h1 className={styles.title}>Nothing lives here</h1>
        <p className={styles.note}>
          This address doesn’t lead anywhere. The <Link href="/">homepage</Link>{" "}
          is this way.
        </p>
      </div>
      <Blocks />
    </Page>
  );
}
