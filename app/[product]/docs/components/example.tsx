"use client";

import { useEffect, useState } from "react";
import { CopyIcon } from "@/app/ask/components/copy";
import styles from "../docs.module.css";

/** Copy the original example, preserving its line breaks even on narrow screens. */
export function Example({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  /** Leave the example selected for manual copying if the browser denies clipboard access. */
  async function copy(event: React.MouseEvent<HTMLButtonElement>) {
    const block = event.currentTarget.previousElementSibling!;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      window.getSelection()?.selectAllChildren(block);
    }
  }
  return (
    <div className={styles.example}>
      <pre>
        <code>{code}</code>
      </pre>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy example"}
        onClick={copy}
      >
        <CopyIcon copied={copied} />
      </button>
    </div>
  );
}
