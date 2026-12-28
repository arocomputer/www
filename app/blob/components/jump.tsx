"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { address, type Place } from "../address";
import { moveSearch } from "@/components/search";
import { useRepository } from "./frame";
import { FileMark, Magnifier } from "./icons";
import styles from "../blob.module.css";

const SHOWN = 40;

function score(path: string, query: string) {
  const text = path.toLowerCase();
  const name = text.lastIndexOf("/") + 1;
  let at = -1;
  let total = 0;
  for (const char of query) {
    const found = text.indexOf(char, at + 1);
    if (found < 0) return -1;
    total += found === at + 1 ? 3 : 1;
    if (found >= name) total += 2;
    if (found === 0 || "/._-".includes(text[found - 1])) total += 2;
    at = found;
  }
  return total - path.length / 100;
}

/**
 * Going to any file by typing part of its name: the button in the header,
 * or Ctrl K (⌘K on a Mac) anywhere. The button grows into the dialog and
 * the dialog shrinks back into it, as the docs' search does
 * (components/search.ts). Arrow keys move through the matches and Enter
 * opens one. It finds any file in the repository, but not a symlink.
 */
export function Jump({ base, at }: { base: string; at: Place }) {
  const { paths, links } = useRepository();
  const files = useMemo(
    () =>
      paths.filter(
        (path) => !path.endsWith("/") && !Object.hasOwn(links, path),
      ),
    [paths, links],
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(0);
  const mac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => true,
  );

  const matches = useMemo(() => {
    const typed = query.toLowerCase().replace(/\s+/g, "");
    if (!typed) return files.slice(0, SHOWN);
    return files
      .map((path) => ({ path, score: score(path, typed) }))
      .filter((match) => match.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, SHOWN)
      .map((match) => match.path);
  }, [files, query]);

  const open = () => {
    if (dialog.current?.open) return;
    setQuery("");
    setChosen(0);
    moveSearch(() => {
      dialog.current?.showModal();
      dialog.current?.querySelector("input")?.focus();
    });
  };
  const dismiss = () => moveSearch(() => dialog.current?.close());
  const go = (path: string) => {
    dialog.current?.close();
    router.push(address(base, { ...at, path }));
  };

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (dialog.current?.open) dismiss();
        else open();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  return (
    <>
      <button
        type="button"
        data-search
        className={styles.jump}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Magnifier />
        <span>Go to file</span>
        <kbd>{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        ref={dialog}
        data-search
        className={styles.dialog}
        aria-label="Go to file"
        onCancel={(event) => {
          event.preventDefault();
          dismiss();
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dismiss();
        }}
      >
        <div className={styles.search}>
          <Magnifier />
          <input
            autoFocus
            value={query}
            placeholder={`Go to a file in ${at.repo}`}
            aria-label="File name"
            aria-controls="blob-matches"
            aria-activedescendant={
              matches.length ? `blob-match-${chosen}` : undefined
            }
            onChange={(event) => {
              setQuery(event.target.value);
              setChosen(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const step = event.key === "ArrowDown" ? 1 : -1;
                setChosen(
                  (chosen + step + matches.length) %
                    Math.max(1, matches.length),
                );
              } else if (event.key === "Enter" && matches[chosen]) {
                go(matches[chosen]);
              }
            }}
          />
        </div>
        <ul className={styles.matches} id="blob-matches" role="listbox">
          {matches.map((path, n) => {
            const cut = path.lastIndexOf("/") + 1;
            return (
              <li
                key={path}
                id={`blob-match-${n}`}
                role="option"
                aria-selected={n === chosen}
                onMouseMove={() => setChosen(n)}
                onClick={() => go(path)}
                ref={(el) => {
                  if (n === chosen) el?.scrollIntoView({ block: "nearest" });
                }}
              >
                <FileMark path={path} />
                <span>{path.slice(cut)}</span>
                <span className={styles.folder}>{path.slice(0, cut)}</span>
              </li>
            );
          })}
          {!matches.length && <li className={styles.none}>No file matches</li>}
        </ul>
      </dialog>
    </>
  );
}
