"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Chevron } from "@/app/assets/icons/chevron";
import { address, local, type Place } from "../address";
import { Go } from "./go";
import { FileMark, Folder, Symlink } from "./icons";
import styles from "../blob.module.css";

type Node = { name: string; path: string; folder: boolean; children: Node[] };

function nest(paths: string[]) {
  const root: Node = { name: "", path: "", folder: true, children: [] };
  const folders = new Map([["", root]]);
  for (const entry of paths) {
    const folder = entry.endsWith("/");
    const path = folder ? entry.slice(0, -1) : entry;
    const cut = path.lastIndexOf("/");
    const node = { name: path.slice(cut + 1), path, folder, children: [] };
    folders.get(path.slice(0, Math.max(0, cut)))?.children.push(node);
    if (folder) folders.set(path, node);
  }
  for (const folder of folders.values())
    folder.children.sort(
      (a, b) => +b.folder - +a.folder || a.name.localeCompare(b.name),
    );
  return root;
}

function ancestors(path: string) {
  const parts = path.split("/");
  return parts.map((_, n) => parts.slice(0, n + 1).join("/"));
}

/**
 * The repository's files down the side, as an editor shows them: a folder
 * opens and closes in place, its contents cascading in, and only a file
 * opens beside the list. The folders on the way to the open
 * page start open, and stay open as you go.
 * `paths` is every file and folder, folders ending in "/". A symlink is a
 * row of its own that opens where it leads (`links`, by path; a folder's
 * ends in "/"), rather than a folder opening in place.
 */
export function Tree({
  base,
  at: repository,
  paths,
  links,
}: {
  base: string;
  /** The repository and branch, tag or commit; the open page comes from the address. */
  at: Place;
  paths: string[];
  links: Record<string, string>;
}) {
  const top = address("", { ...repository, path: "" });
  const pathname = local(usePathname());
  const at = {
    ...repository,
    path: pathname
      .slice(top.length + 1)
      .split("/")
      .map((part) => {
        try {
          return decodeURIComponent(part);
        } catch {
          return part;
        }
      })
      .join("/"),
  };
  const [root] = useState(() => nest(paths));
  const [open, setOpen] = useState(() => new Set(ancestors(at.path)));
  const [shown, setShown] = useState(at.path);
  if (shown !== at.path) {
    setShown(at.path);
    setOpen(new Set([...open, ...ancestors(at.path)]));
  }
  const [opened, setOpened] = useState<string | null>(null);
  const flip = (path: string) => {
    const next = new Set(open);
    if (next.has(path)) next.delete(path);
    else {
      next.add(path);
      setOpened(path);
    }
    setOpen(next);
  };

  const rows = (node: Node, depth: number): React.ReactNode[] =>
    node.children.flatMap((child, n) => {
      const here = child.path === at.path;
      const fresh = opened !== null && node.path === opened;
      const row = (
        <li
          key={child.path}
          className={fresh ? styles.fresh : undefined}
          style={{ "--depth": depth, "--i": n } as React.CSSProperties}
        >
          {child.folder ? (
            <button
              type="button"
              className={styles.row}
              style={{ "--depth": depth } as React.CSSProperties}
              aria-expanded={open.has(child.path)}
              // A double-click would open the folder and close it again.
              onClick={(event) => event.detail < 2 && flip(child.path)}
            >
              <span
                className={styles.twisty}
                data-open={open.has(child.path) || undefined}
              >
                <Chevron />
              </span>
              <Folder />
              <span className={styles.name}>{child.name}</span>
            </button>
          ) : (
            <Go
              href={address(base, {
                ...at,
                path: links[child.path]?.replace(/\/$/, "") ?? child.path,
              })}
              className={styles.row}
              style={{ "--depth": depth } as React.CSSProperties}
              aria-current={here ? "page" : undefined}
              title={
                links[child.path] &&
                `Links to ${links[child.path].replace(/\/$/, "")}`
              }
            >
              <span className={styles.twisty} />
              {links[child.path] ? (
                <Symlink folder={links[child.path].endsWith("/")} />
              ) : (
                <FileMark path={child.path} />
              )}
              <span className={styles.name}>{child.name}</span>
            </Go>
          )}
        </li>
      );
      return child.folder && open.has(child.path)
        ? [row, ...rows(child, depth + 1)]
        : [row];
    });

  return (
    <nav aria-label="Files">
      <ul className={styles.tree}>{rows(root, 0)}</ul>
    </nav>
  );
}
