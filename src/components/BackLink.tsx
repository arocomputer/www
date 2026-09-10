"use client";

import { useRouter } from "next/navigation";

type BackLinkProps = { fallbackHref?: string };

/** Return through history, or to the fallback on a direct landing. */
export function BackLink({ fallbackHref = "/" }: BackLinkProps) {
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
      className="inline-block"
    >
      ← Back
    </a>
  );
}
