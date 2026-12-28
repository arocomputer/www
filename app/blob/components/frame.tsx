"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { local } from "../address";
import { List } from "./icons";
import styles from "../blob.module.css";

const Sheet = createContext<{ open: boolean; toggle: () => void }>({
  open: false,
  toggle: () => {},
});

/**
 * The repository's files, sent once, by the layout, for the parts that list
 * them: the file list (tree.tsx) and Go to file (jump.tsx). `paths` is every
 * file and folder, folders ending in "/". A symlink is a path of its own,
 * with where it leads in `links` (a folder's ends in "/").
 */
const Repository = createContext<{
  paths: string[];
  links: Record<string, string>;
}>({ paths: [], links: {} });
export const useRepository = () => use(Repository);

/** How long after a page arrives a click on a link is taken as the rest of a double-click. */
const SETTLING = 400;

/**
 * blob's screen, around a repository's pages (layout.tsx): the file list
 * down the left and the open folder or file beside it, filling the window
 * like an editor rather than sitting in the site's column. The front page
 * (`home`) has the whole width and no file list. On a phone the
 * file list is a sheet that the Files button in a page's header opens, and
 * that closes again once you pick something.
 *
 * It also keeps the page steady to use: the second click of a double-click
 * never follows a link, so it can't open whatever the new page put under
 * the pointer, and Cmd/Ctrl+A selects the page's file, the element marked
 * `data-all`, rather than the whole screen.
 */
export function Frame({
  home,
  paths,
  links,
  sidebar,
  children,
}: {
  /** The repository's front page, which goes without the file list, as `address("", …)` writes it. */
  home: string;
  paths: string[];
  links: Record<string, string>;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const repository = useMemo(() => ({ paths, links }), [paths, links]);
  const pathname = usePathname();
  const [shown, setShown] = useState(pathname);
  if (shown !== pathname) {
    setShown(pathname);
    setOpen(false);
  }
  const arrived = useRef(-Infinity);
  const first = useRef(pathname);
  useEffect(() => {
    if (pathname !== first.current) arrived.current = performance.now();
  }, [pathname]);

  useEffect(() => {
    const all = (event: KeyboardEvent) => {
      if (event.key !== "a" || !(event.metaKey || event.ctrlKey)) return;
      if (event.shiftKey || event.altKey) return;
      const focus = document.activeElement as HTMLElement | null;
      if (focus?.closest("input, textarea, [contenteditable], dialog")) return;
      const file = document.querySelector("main [data-all]");
      if (!file) return;
      event.preventDefault();
      const range = document.createRange();
      range.selectNodeContents(file);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    };
    addEventListener("keydown", all);
    return () => removeEventListener("keydown", all);
  }, []);

  const steady = (event: React.MouseEvent) => {
    if (!(event.target as Element).closest("a[href]")) return;
    if (event.detail > 1 || performance.now() - arrived.current < SETTLING) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);

  return (
    <Sheet value={{ open, toggle: () => setOpen(!open) }}>
      <Repository value={repository}>
        <div
          className={styles.app}
          data-bare
          data-open={open || undefined}
          data-home={local(pathname) === home || undefined}
          onClickCapture={steady}
        >
          <aside className={styles.sidebar} id="blob-files">
            {sidebar}
          </aside>
          <button
            type="button"
            className={styles.scrim}
            aria-label="Close the file list"
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <main className={styles.main}>{children}</main>
        </div>
      </Repository>
    </Sheet>
  );
}

/** The button in a page's header that opens the file list on a phone; hidden wider. */
export function Files() {
  const { open, toggle } = use(Sheet);
  return (
    <button
      type="button"
      className={`${styles.tool} ${styles.files}`}
      aria-label="Files"
      aria-controls="blob-files"
      aria-expanded={open}
      onClick={toggle}
    >
      <List />
    </button>
  );
}
