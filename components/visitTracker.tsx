"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arrived, leaving } from "@/utils/visits";

/**
 * Remembers which page the visitor is leaving, for `BackLink`. It notes the page
 * when someone clicks a link to another page here, or goes back or forward in
 * the browser, before the next page draws. Render it once, in the root layout.
 */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => arrived(pathname), [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.origin !== location.origin) return;
      if (link.pathname !== location.pathname) leaving();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", leaving);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", leaving);
    };
  }, []);

  return null;
}
