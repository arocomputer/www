"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { arrived, cameFrom, leaving, spot } from "@/utils/visits";

/** Whether the entry before this one in the tab's history is at `to`. */
function behind(to: URL) {
  const { navigation } = globalThis as { navigation?: Navigation };
  const index = navigation?.currentEntry?.index ?? 0;
  const before = index > 0 ? navigation?.entries()[index - 1]?.url : null;
  if (!before) return false;
  const url = new URL(before);
  return (
    url.origin === to.origin &&
    url.pathname + url.search === to.pathname + to.search
  );
}

/**
 * Record completed page visits, including browser back and forward; render
 * it once in the root layout. A link to the page the visitor came from lands
 * them where they left it, rather than at its top. A back link (`data-back`)
 * to the page just before this one in the tab's history steps back to it
 * instead, so the browser's forward button still returns.
 */
export function VisitTracker() {
  const pathname = usePathname();
  const returning = useRef<number | undefined>(undefined);

  useEffect(() => {
    arrived(pathname);
    const top = returning.current;
    returning.current = undefined;
    if (top === undefined) return;
    // Next.js puts a new page at its top as it commits; go back down after.
    window.scrollTo(0, top);
    requestAnimationFrame(() => window.scrollTo(0, top));
  }, [pathname]);

  useEffect(() => {
    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const link = (event.target as Element).closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;
      const to = new URL(link.href);
      const here = location.pathname;
      if (to.origin !== location.origin || to.pathname === here) return;
      if (link.hasAttribute("data-back") && behind(to)) {
        event.preventDefault();
        history.back();
        return;
      }
      leaving(here, scrollY);
      returning.current =
        cameFrom(here) === to.pathname && !to.hash
          ? spot(to.pathname)
          : undefined;
    };
    document.addEventListener("click", follow, true);
    return () => document.removeEventListener("click", follow, true);
  }, []);

  return null;
}
