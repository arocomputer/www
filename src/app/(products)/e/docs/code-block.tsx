"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * A code block. A labelled block is one a reader runs or reuses, so it offers
 * copying: a single line copies from the code itself, and a longer one copies
 * from the header icon alone, so selecting text in it never starts a copy. A
 * block without a label is an example — plain preformatted text, no chrome and
 * nothing to copy. `text` is what the clipboard gets, so a highlighted block
 * keeps its original whitespace.
 */
export function CodeBlock({
  children,
  text,
  label,
}: {
  /** The rendered code: a plain string, or the highlighter's spans. */
  children: ReactNode;
  /** Exact source to copy; defaults to `children` when `children` is a string. */
  text?: string;
  /** Caption of a block worth copying; omit it for an example. */
  label?: string;
}) {
  const source = text ?? (typeof children === "string" ? children : "");
  const multiline = /[\r\n]/.test(source.trimEnd());
  const [status, setStatus] = useState("");
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);
  /** Keep successful feedback for three seconds without changing the code block's height. */
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      clearTimeout(reset.current);
      setStatus("Copied");
      reset.current = setTimeout(() => setStatus(""), 3000);
    } catch {
      clearTimeout(reset.current);
      setStatus("Select the code to copy it");
    }
  }
  const icon = (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {status === "Copied" ? (
        <path d="m5 12 4 4L19 6" />
      ) : (
        <>
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
        </>
      )}
    </svg>
  );
  return (
    <div className="e-doc-code">
      {label !== undefined && (
        <div className="e-doc-code-bar" data-pagefind-ignore>
          <span>{label}</span>
          {multiline && (
            <button
              className="e-copy"
              type="button"
              onClick={copy}
              aria-label={"Copy " + label}
              title={status || "Copy " + label}
              data-copied={status === "Copied"}
            >
              {icon}
            </button>
          )}
        </div>
      )}
      <div className="e-doc-code-body">
        {label !== undefined && !multiline ? (
          <button
            className="e-copy"
            type="button"
            onClick={copy}
            aria-label={"Copy " + label}
            title={status || "Copy " + label}
            data-copied={status === "Copied"}
          >
            <code className="e-doc-code-text">{children}</code>
            {icon}
          </button>
        ) : (
          <code className="e-doc-code-text">{children}</code>
        )}
      </div>
      {label !== undefined && (
        <span className="e-visually-hidden" role="status" data-pagefind-ignore>
          {status}
        </span>
      )}
    </div>
  );
}
