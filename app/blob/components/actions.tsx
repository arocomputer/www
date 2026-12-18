"use client";

import { useState, useSyncExternalStore } from "react";
import { Checkmark } from "@/app/assets/icons/checkmark";
import { Clipboard } from "@/app/assets/icons/clipboard";
import { GitHub } from "@/app/assets/icons/github";
import { address, github, type Place } from "../address";
import styles from "../blob.module.css";

function useHash() {
  return useSyncExternalStore(
    (change) => {
      addEventListener("hashchange", change);
      return () => removeEventListener("hashchange", change);
    },
    () => location.hash,
    () => "",
  );
}

/**
 * What you can do with the open folder or file, at the right of the
 * header: copy a link to it that won't move (pinned to its commit), open
 * its bytes, and open the same place on GitHub. Both links carry the lines
 * picked in the file, as GitHub writes them (#L12-L40).
 */
export function Actions({
  base,
  at,
  sha,
  folder,
  bytes,
}: {
  base: string;
  at: Place;
  /** The commit the page shows, for the link that won't move. */
  sha: string;
  folder: boolean;
  /** Where the file's bytes are, for a file. */
  bytes?: string;
}) {
  const hash = useHash();
  const lines = /^#L\d+(-L\d+)?$/.test(hash) ? hash : "";
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const pinned = address(base, { ...at, ref: sha });
    await navigator.clipboard.writeText(location.origin + pinned + lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={styles.actions}>
      <button type="button" className={styles.action} onClick={copy}>
        <span
          className={styles.icon}
          data-copied={copied || undefined}
          aria-hidden
        >
          <Clipboard className={styles.clipboard} />
          <Checkmark className={styles.checkmark} />
        </span>
        <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
      </button>
      {bytes && (
        <a className={styles.action} href={bytes}>
          Raw
        </a>
      )}
      <a
        className={`${styles.action} ${styles.github}`}
        href={github(at, folder) + lines}
        target="_blank"
        rel="noreferrer"
        aria-label="View on GitHub"
        title="View on GitHub"
      >
        <GitHub />
      </a>
    </div>
  );
}
