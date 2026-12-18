"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Arrow } from "@/app/assets/icons/arrow";
import { PAGES } from "@/utils/site";
import { cameFrom } from "@/utils/visits";
import styles from "./page.module.css";

/**
 * The way back, named for where the visitor came from: "Manifesto" if they came
 * from the manifesto. Anyone who arrived from outside the site, or from a page
 * not in `PAGES`, gets "Home". Needs `VisitTracker` in the layout, which
 * makes it step back through history when that's where it leads.
 */
export function BackLink() {
  const path = cameFrom(usePathname());
  const from = path && path in PAGES ? path : "/";
  return (
    <Link className={styles.back} href={from} data-back>
      <Arrow className={styles.arrow} back />
      {PAGES[from]}
    </Link>
  );
}
