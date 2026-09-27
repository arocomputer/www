import { useEffect } from "react";

/**
 * While a full-screen mobile menu is open: Escape closes it, the page behind
 * cannot scroll (so the header and its close button stay in place), and the
 * page content named by `behind` is inert, so Tab stays inside the menu.
 */
export function useMenuLock(open: boolean, close: () => void, behind: string) {
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const covered = [...document.querySelectorAll<HTMLElement>(behind)];
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    root.classList.add("e-menu-open");
    covered.forEach((element) => (element.inert = true));
    document.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("e-menu-open");
      covered.forEach((element) => (element.inert = false));
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, behind]);
}
