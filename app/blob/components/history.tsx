"use client";

import { useSyncExternalStore } from "react";
import styles from "../blob.module.css";

/** The browser's Navigation API, where it has one (Chromium), for whether there's a page to go back or forward to. */
type Navigation = EventTarget & { canGoBack: boolean; canGoForward: boolean };
const navigation = () => (globalThis as { navigation?: Navigation }).navigation;

function subscribe(change: () => void) {
  const found = navigation();
  found?.addEventListener("currententrychange", change);
  return () => found?.removeEventListener("currententrychange", change);
}

/**
 * Back and forward through the pages you've visited, as an editor's
 * arrows sit opposite the project's name. Where the browser can say there's
 * nowhere to go, the arrow is dimmed; elsewhere both always work.
 */
export function History() {
  const back = useSyncExternalStore(
    subscribe,
    () => navigation()?.canGoBack ?? true,
    () => true,
  );
  const forward = useSyncExternalStore(
    subscribe,
    () => navigation()?.canGoForward ?? true,
    () => true,
  );
  return (
    <div className={styles.history}>
      <button
        type="button"
        aria-label="Back"
        disabled={!back}
        onClick={() => history.back()}
      >
        <Step />
      </button>
      <button
        type="button"
        aria-label="Forward"
        disabled={!forward}
        onClick={() => history.forward()}
      >
        <Step forward />
      </button>
    </div>
  );
}

/**
 * A short arrow for a step back or forward: a stem barely longer than its
 * head, so it reads as a step rather than the site's long link arrow.
 */
function Step({ forward }: { forward?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      style={forward ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M12.25 8h-8.5M8.25 3.5 3.75 8l4.5 4.5" />
    </svg>
  );
}
