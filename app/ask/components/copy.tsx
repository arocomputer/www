import { Checkmark } from "@/app/assets/icons/checkmark";
import { Clipboard } from "@/app/assets/icons/clipboard";
import styles from "./copy.module.css";

/** Keep both glyphs mounted so the clipboard can recede as the check draws in. */
export function CopyIcon({ copied }: { copied: boolean }) {
  return (
    <span className={styles.icon} data-copied={copied || undefined} aria-hidden>
      <Clipboard className={styles.clipboard} />
      <Checkmark className={styles.checkmark} />
    </span>
  );
}
