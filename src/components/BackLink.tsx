"use client";

import { useRouter } from "next/navigation";

// Quiet mono control — same register as footer index links and legal metadata.
const backLinkClass =
  "inline-block font-mono text-[0.8125rem] leading-[normal] text-ink-muted transition-colors duration-150 hover:text-ink focus-visible:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * Return to the previous page (e.g. wherever the footer was clicked from).
 * Falls back to `fallbackHref` when there's no history to pop — direct
 * landings, new tabs. Modifier-clicks keep the native link behavior.
 */
export function BackLink({ fallbackHref = "/" }: { fallbackHref?: string }) {
  const router = useRouter();

  return (
    <a
      href={fallbackHref}
      onClick={(event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        event.preventDefault();

        if (typeof window !== "undefined" && window.history.length > 1) {
          router.back();
          return;
        }

        router.push(fallbackHref);
      }}
      className={backLinkClass}
    >
      ← Back
    </a>
  );
}
