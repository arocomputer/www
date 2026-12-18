"use client";

import { useEffect, useState } from "react";
import { CopyIcon } from "@/app/ask/components/copy";
import styles from "./example.module.css";

/**
 * A code block with a copy button over its top right, as the docs and
 * blob's READMEs show their examples. It copies the original text,
 * preserving its line breaks even on narrow screens. `html` is the code
 * already coloured, as blob colours it, to show in place of the plain text.
 */
export function Example({ code, html }: { code: string; html?: string }) {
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
        {html ? (
          <code dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code>{code}</code>
        )}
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
