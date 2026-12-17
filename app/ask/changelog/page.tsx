import type { Metadata } from "next";
import { Page } from "@/components/page";
import { Timeline } from "./components/timeline";
import { parseChangelog } from "./releases";
import source from "./changelog.md";
import styles from "./changelog.module.css";

export const metadata: Metadata = {
  title: "Changelog - Every release of Ask",
  description:
    "Every release of Ask, newest first: what's new, what's improved and what's fixed.",
};

/**
 * Ask's changelog: every release, newest first. The releases come from
 * changelog.md, Ask's own CHANGELOG.md (read by releases.ts); the rail, the
 * coloured squares and the filter are in components/timeline.tsx.
 */
export default function ChangelogPage() {
  return (
    <Page title="Changelog">
      <p className={styles.lede}>Every release of Ask, newest first.</p>
      <Timeline releases={parseChangelog(source)} />
    </Page>
  );
}
