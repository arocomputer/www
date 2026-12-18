"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { glide } from "@/utils/glide";
import styles from "../docs.module.css";

/** Only article headings can be destinations, even when a URL is pasted in. */
function destination() {
  const id = location.hash.slice(1);
  const heading = id ? document.getElementById(id) : null;
  return heading?.matches("article h2") ? heading : null;
}

/**
 * Coordinate links from Markdown, the outline and search without changing
 * native history traversal. The docs end with their own next-guide link, so
 * they go without the site footer (data-bare; components/footer.tsx).
 */
export function Reading({
  product,
  children,
}: {
  product: string;
  children: React.ReactNode;
}) {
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
      !link.pathname.startsWith(`/${product}/docs/`) ||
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
      data-product={product}
      data-bare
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
