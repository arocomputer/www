"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { matches, type Entry } from "../search";
import entrance from "@/components/entrance.module.css";
import styles from "./search.module.css";

/** A magnifier drawn on the same grid as the navigation icons. */
function Magnifier() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <circle cx="6.75" cy="6.75" r="4.75" />
      <path d="m10.25 10.25 3.75 3.75" />
    </svg>
  );
}

/** Highlight a literal match, cropping long excerpts around the first occurrence. */
function Match({
  text,
  query,
  excerpt = false,
}: {
  text: string;
  query: string;
  excerpt?: boolean;
}) {
  const lower = text.toLowerCase();
  const term = query.toLowerCase().trim();
  const word = lower.includes(term)
    ? term
    : term.split(/\s+/).find((part) => lower.includes(part));
  const at = word ? lower.indexOf(word) : -1;
  const start = excerpt && at > 36 ? lower.lastIndexOf(" ", at - 28) + 1 : 0;
  const end = excerpt ? start + 160 : text.length;
  if (!word) return text.slice(0, end);
  return (
    <>
      {start > 0 && "…"}
      {text.slice(start, at)}
      <mark>{text.slice(at, at + word.length)}</mark>
      {text.slice(at + word.length, end)}
    </>
  );
}

/** Move the pill between the sidebar and the top layer when the browser supports it. */
function moveSearch(change: () => void) {
  if (
    document.startViewTransition &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(change);
  } else change();
}

/** The native dialog handles focus containment, Escape and return. */
export function Search({
  product,
  name,
  onNavigate,
}: {
  product: string;
  name: string;
  onNavigate: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [shortcutLabel, setShortcutLabel] = useState("⌘ K");
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState(0);
  const results = matches(entries, query);

  /** Fetch only the public static index. The words typed into the field stay on the device. */
  function open() {
    if (dialog.current?.open) return;
    document.getElementById("results")?.scrollTo(0, 0);
    setQuery("");
    setSelection(0);
    moveSearch(() => {
      dialog.current?.showModal();
      field.current?.focus();
    });
    if (entries.length) return;
    setFailed(false);
    fetch(`/${product}/docs/search`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<Entry[]>;
      })
      .then(setEntries)
      .catch(() => setFailed(true));
  }

  /** Follow a result immediately, but animate explicit dismissals back into the sidebar. */
  function dismiss() {
    moveSearch(() => dialog.current?.close());
  }

  const openFromKeyboard = useEffectEvent(open);
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) setShortcutLabel("Ctrl K");
    const shortcut = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        !event.shiftKey &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        openFromKeyboard();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  return (
    <>
      <button
        type="button"
        data-docs-search
        className={styles.trigger}
        aria-label="Search documentation"
        aria-keyshortcuts="Meta+k Control+k"
        aria-haspopup="dialog"
        onClick={open}
      >
        <Magnifier />
        <span>Search</span>
        <kbd>{shortcutLabel}</kbd>
      </button>
      <dialog
        ref={dialog}
        data-docs-search
        className={styles.dialog}
        aria-label={`Search ${name} documentation`}
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        <div className={styles.panel}>
          <div className={styles.field}>
            <Magnifier />
            <input
              ref={field}
              type="text"
              role="combobox"
              aria-expanded={Boolean(query.trim())}
              aria-autocomplete="list"
              aria-controls="results"
              aria-activedescendant={
                results.length ? "result-" + selection : undefined
              }
              aria-label="Search documentation"
              placeholder="Search"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSelection(0);
                document.getElementById("results")?.scrollTo(0, 0);
              }}
              onKeyDown={(event) => {
                if (!results.length || event.nativeEvent.isComposing) return;
                if (event.key === "Enter") {
                  event.preventDefault();
                  document.getElementById("result-" + selection)?.click();
                }
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const next =
                    (selection +
                      (event.key === "ArrowDown" ? 1 : -1) +
                      results.length) %
                    results.length;
                  setSelection(next);
                  document
                    .getElementById("result-" + next)
                    ?.scrollIntoView({ block: "nearest" });
                }
              }}
            />
            <button type="button" onClick={dismiss} aria-label="Close search">
              <kbd>esc</kbd>
            </button>
          </div>
          <div
            className={`${styles.results} ${entrance.appear}`}
            id="results"
            role="listbox"
            aria-label="Results"
          >
            {results.map(({ page, heading, href, text }, i) => (
              <div key={href} role="presentation">
                {page !== results[i - 1]?.page && (
                  <div className={styles.group} aria-hidden>
                    {page}
                  </div>
                )}
                <a
                  aria-label={heading ? heading + " · " + page : page}
                  id={"result-" + i}
                  role="option"
                  aria-selected={selection === i}
                  href={href}
                  tabIndex={-1}
                  onPointerMove={() => setSelection(i)}
                  onClick={() => {
                    dialog.current?.close();
                    onNavigate();
                  }}
                >
                  <span className={styles.label}>
                    <Match text={heading || page} query={query} />
                  </span>
                  <span className={styles.excerpt}>
                    <Match text={text} query={query} excerpt />
                  </span>
                </a>
              </div>
            ))}
          </div>
          {query.trim() && !results.length && (
            <p role="status">
              {failed
                ? "Couldn’t load the guides. Close search and try again."
                : entries.length
                  ? "No matching guides."
                  : "Loading guides…"}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
