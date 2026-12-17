import type { Metadata } from "next";
import { Page } from "@/components/page";
import { Rows } from "@/components/rows";
import { paperRows } from "@/utils/papers";
import styles from "./papers.module.css";

export const metadata: Metadata = {
  title: "Papers",
  description: "Engineering, research, and updates from Aro.",
  alternates: { canonical: "/papers" },
};

/** Every paper, newest first, as rows with their dates. */
export default function Papers() {
  return (
    <Page back>
      <h1 className={styles.title}>Papers</h1>
      <p className={styles.lede}>
        Engineering, research, and updates from Aro.
      </p>
      <Rows items={paperRows} />
    </Page>
  );
}
