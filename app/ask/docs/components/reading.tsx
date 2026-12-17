"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import styles from "../docs.module.css";

/** Only article headings can be destinations, even when a URL is pasted in. */
function destination() {
  const id = location.hash.slice(1);
  const heading = id ? document.getElementById(id) : null;
  return heading?.matches("article h2") ? heading : null;
}

/** Ease to a section or the top of the current guide. Hand control back on any manual scroll. */
function glide(heading: HTMLElement | null, crossGuide = false) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  heading?.removeAttribute("data-arrived");
  const margin = heading
    ? parseFloat(getComputedStyle(heading).scrollMarginTop)
    : 0;
  const top = heading
    ? scrollY + heading.getBoundingClientRect().top - margin
    : 0;
  const end = Math.max(
    0,
    Math.min(top, document.documentElement.scrollHeight - innerHeight),
  );
  // A new guide has no shared reading position. Show a little context above the result.
  const start = crossGuide ? Math.max(0, end - innerHeight * 0.7) : scrollY;
  const distance = end - start;
  const duration = Math.min(640, 230 + Math.sqrt(Math.abs(distance)) * 7);

  const finish = () => {
    // The entrance can shift the heading a few pixels while scrolling.
    if (heading) {
      heading.scrollIntoView({ behavior: "instant" });
      heading.querySelector("a")?.focus({ preventScroll: true });
      heading.dataset.arrived = "";
    } else window.scrollTo(0, 0);
  };
  if (reduced || Math.abs(distance) < 2) {
    finish();
    return;
  }

  const controller = new AbortController();
  const cancel = () => controller.abort();
  for (const event of [
    "wheel",
    "touchstart",
    "pointerdown",
    "keydown",
    "popstate",
  ]) {
    window.addEventListener(event, cancel, {
      passive: true,
      signal: controller.signal,
    });
  }
  const started = performance.now();
  const step = (now: number) => {
    if (controller.signal.aborted) return;
    const t = Math.max(0, (now - started) / duration);
    if (t >= 1) {
      cancel();
      finish();
      return;
    }
    const eased = t * t * (3 - 2 * t);
    window.scrollTo(0, start + distance * eased);
    requestAnimationFrame(step);
  };
  window.scrollTo(0, start);
  requestAnimationFrame(step);
  return cancel;
}

/** Coordinate links from Markdown, the outline and search without changing native history traversal. */
export function Reading({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const pending = useRef("");
  const stop = useRef<(() => void) | undefined>(undefined);

  useLayoutEffect(() => {
    // Direct links and history traversal keep the browser's own scroll position.
    const restore = () => {
      const heading = destination();
      if (heading) heading.dataset.arrived = "";
    };
    if (pending.current === pathname) stop.current = glide(destination(), true);
    else restore();
    pending.current = "";
    window.addEventListener("hashchange", restore);
    return () => {
      stop.current?.();
      window.removeEventListener("hashchange", restore);
    };
  }, [pathname]);

  /** Leave modified clicks and links already handled by Next.js alone. */
  function follow(event: React.MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest("a");
    if (
      !link ||
      link.origin !== location.origin ||
      !link.pathname.startsWith("/ask/docs/") ||
      link.target ||
      link.hasAttribute("download")
    )
      return;
    event.preventDefault();
    stop.current?.();
    if (link.pathname !== pathname) {
      pending.current = link.hash ? link.pathname : "";
      router.push(link.pathname + link.search + link.hash, {
        scroll: !link.hash,
      });
      return;
    }
    if (location.hash !== link.hash) history.pushState(null, "", link.href);
    // The mobile outline must collapse before measuring the destination.
    const frame = requestAnimationFrame(() => {
      stop.current = glide(destination());
    });
    stop.current = () => cancelAnimationFrame(frame);
  }

  return (
    <div
      className={styles.guide}
      onClick={follow}
      onAnimationEnd={(event) => {
        const heading = (event.target as Element).closest("h2[data-arrived]");
        heading?.removeAttribute("data-arrived");
      }}
    >
      {children}
    </div>
  );
}
