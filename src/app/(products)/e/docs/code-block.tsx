"use client";

import { useEffect, useRef, useState } from "react";

/** Copy the exact code, retaining selectable text when clipboard access is unavailable. */
export function CodeBlock({
  children,
  label = "Terminal",
}: {
  children: string;
  label?: string;
}) {
  const [status, setStatus] = useState("");
  const reset = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(reset.current), []);
  /** Keep successful feedback for three seconds without changing the code block's height. */
  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      clearTimeout(reset.current);
      setStatus("Copied");
      reset.current = setTimeout(() => setStatus(""), 3000);
    } catch {
      clearTimeout(reset.current);
      setStatus("Select the code to copy it");
    }
  }
  return (
    <div className="e-doc-code">
      <div className="e-doc-code-bar" data-pagefind-ignore>
        <span>{label}</span>
      </div>
      <div className="e-doc-code-body">
        <pre tabIndex={0} role="group" aria-label={label + " code"}>
          <code>{children}</code>
        </pre>
        <button
          className="e-copy"
          onClick={copy}
          aria-label={"Copy " + label}
          title={status || "Copy " + label}
          data-copied={status === "Copied"}
        >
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
        </button>
      </div>
      <span className="e-visually-hidden" role="status" data-pagefind-ignore>
        {status}
      </span>
    </div>
  );
}
