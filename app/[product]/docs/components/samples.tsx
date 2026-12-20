"use client";

import { useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Example } from "@/components/example";
import { LANGUAGES, type Language } from "../samples";
import styles from "./samples.module.css";

const languages = Object.keys(LANGUAGES) as Language[];

/**
 * The language every sample shows, kept in memory alone: it lasts from guide
 * to guide until the page is loaded again, and leaves nothing in the browser.
 */
let chosen: Language = "ts";
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * One sample in each language, with a switch over it that changes every
 * sample at once. The switch stays where it was on screen, though samples
 * above it change height too. Both samples are in the page, so without
 * JavaScript the docs page shows them one after the other.
 */
export function Samples({ samples }: { samples: Record<Language, string> }) {
  const root = useRef<HTMLDivElement>(null);
  const language = useSyncExternalStore(
    subscribe,
    () => chosen,
    () => "ts" as const,
  );

  function pick(next: Language) {
    const block = root.current!;
    if (next === language) return;
    const { top, height } = block.getBoundingClientRect();
    flushSync(() => {
      chosen = next;
      for (const listener of listeners) listener();
    });
    const now = block.getBoundingClientRect();
    scrollBy({ top: now.top - top, behavior: "instant" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timing = { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
    block.animate(
      [
        { height: `${height}px`, overflow: "clip" },
        { height: `${now.height}px`, overflow: "clip" },
      ],
      timing,
    );
    block
      .querySelector("[data-sample]:not([hidden])")
      ?.animate([{ opacity: 0, filter: "blur(2px)" }, {}], timing);
  }

  return (
    <div ref={root} className={styles.samples}>
      <div className={styles.switch} role="group" aria-label="Language">
        {languages.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === language}
            onClick={() => pick(id)}
          >
            {LANGUAGES[id]}
          </button>
        ))}
      </div>
      {languages.map((id) => (
        <div key={id} data-sample hidden={id !== language}>
          <Example code={samples[id]} />
        </div>
      ))}
    </div>
  );
}
