"use client";

import Link from "next/link";
import { useState } from "react";
import { Arrow } from "./icons/arrow";
import { PAGES } from "@/utils/site";
import { cameFrom } from "@/utils/visits";
import styles from "./page.module.css";

/**
 * The way back, named for where the visitor came from: "Manifesto" if they came
 * from the manifesto. Anyone who arrived from outside the site, or from a page
 * not in `PAGES`, gets "Home". Needs `VisitTracker` in the layout.
 */
export function BackLink() {
  // Read once, when the page first draws; the server and a fresh load both see "Home".
  const [from] = useState(() => {
    const path = cameFrom();
    return path && path in PAGES ? path : "/";
  });
  return (
    <Link className={styles.back} href={from}>
      <Arrow className={styles.arrow} back />
      {PAGES[from]}
    </Link>
  );
}
