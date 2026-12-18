"use client";

import { useEffect, useRef } from "react";
import styles from "../blob.module.css";

function picked(hash: string): [number, number] | null {
  const match = /^#L(\d+)(?:-L(\d+))?$/.exec(hash);
  if (!match) return null;
  const a = Number(match[1]);
  const b = Number(match[2] ?? match[1]);
  return [Math.min(a, b), Math.max(a, b)];
}

/**
 * Picking lines in a file. Clicking a line's number picks it, and
 * shift-clicking another picks everything between; the pick goes into the
 * address, so a copied link opens on those lines, tinted and scrolled to.
 * The code itself is rendered on the server and handed in as `html`: each
 * line a row with the id L<n>, its number a link to #L<n>.
 */
export function Lines({ html }: { html: string }) {
  const table = useRef<HTMLDivElement>(null);
  const anchor = useRef<number | null>(null);

  useEffect(() => {
    const show = (scroll: boolean) => {
      const range = picked(location.hash);
      const rows = table.current?.querySelectorAll<HTMLElement>("[id^=L]");
      rows?.forEach((row) => {
        const n = Number(row.id.slice(1));
        row.toggleAttribute(
          "data-picked",
          !!range && n >= range[0] && n <= range[1],
        );
      });
      if (range && scroll)
        document
          .getElementById(`L${range[0]}`)
          ?.scrollIntoView({ block: "center" });
    };
    show(true);
    const change = () => show(false);
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);

  const pick = (event: React.MouseEvent) => {
    const number = (event.target as Element).closest<HTMLAnchorElement>(
      "a[href^='#L']",
    );
    if (!number) return;
    event.preventDefault();
    const n = Number(number.parentElement!.id.slice(1));
    const range =
      event.shiftKey && anchor.current !== null
        ? `#L${Math.min(anchor.current, n)}-L${Math.max(anchor.current, n)}`
        : `#L${n}`;
    if (!event.shiftKey) anchor.current = n;
    // Replacing the fragment doesn't move the page or fire hashchange, so
    // the pick stays where it was clicked and everything else is told.
    history.replaceState(history.state, "", range);
    dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <div
      ref={table}
      className={styles.code}
      data-all
      onClick={pick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
