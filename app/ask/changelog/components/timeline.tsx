"use client";

import { Fragment, useEffect, useState } from "react";
import { GITHUB_URL } from "@/utils/site";
import { KINDS, type Kind, type Release } from "../releases";
import styles from "../changelog.module.css";

const RELEASES_URL = `${GITHUB_URL}/ask/releases/tag/`;

/** "2026-11-02" as "Nov 2, 2026", the same everywhere it renders. */
const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

/** A change's text with its `code` and [links](https://…) drawn. */
function Inline({ text }: { text: string }) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, n) => {
    if (part.startsWith("`")) return <code key={n}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link)
      return (
        <a key={n} href={link[2]}>
          {link[1]}
        </a>
      );
    return <Fragment key={n}>{part}</Fragment>;
  });
}

/** A release's date, or that it is still being made. */
function When({ release }: { release: Release }) {
  return release.date ? (
    <time dateTime={release.date}>{formatDate(release.date)}</time>
  ) : (
    <>In development</>
  );
}

/** The release being read: the last one whose top has passed the upper third. */
function useReading(ids: string[]) {
  const [reading, setReading] = useState(ids[0]);
  const key = ids.join(" ");
  useEffect(() => {
    const ids = key.split(" ");
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = ids[0];
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < innerHeight / 3) current = id;
      }
      setReading(current);
    };
    const schedule = () => (frame ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [key]);
  return reading;
}

/**
 * Ask's releases, newest first. On wide screens a rail on the left lists every
 * release on one line, with its date, and marks the one being read; the
 * releases themselves fill the column. Each change has a square in its kind's
 * colour, and the legend names the colours and filters by them.
 */
export function Timeline({ releases }: { releases: Release[] }) {
  const [shown, setShown] = useState<Kind | null>(null);
  const visible = releases
    .map((release) => ({
      ...release,
      changes: release.changes.filter((c) => !shown || c.kind === shown),
    }))
    .filter((release) => release.changes.length);
  const ids = visible.map((release) => release.version);
  const reading = useReading(ids);

  return (
    <>
      <div className={styles.legend} role="group" aria-label="Show changes">
        <button
          type="button"
          aria-pressed={shown === null}
          onClick={() => setShown(null)}
        >
          All
        </button>
        {KINDS.map(({ kind, label }) => (
          <button
            key={kind}
            type="button"
            data-kind={kind}
            aria-pressed={shown === kind}
            onClick={() => setShown(shown === kind ? null : kind)}
          >
            <span className={styles.square} aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <nav className={styles.rail} aria-label="Releases">
        <ol>
          {visible.map((release) => (
            <li key={release.version} data-next={!release.date || undefined}>
              <a
                href={`#${release.version}`}
                aria-current={reading === release.version || undefined}
              >
                <span className={styles.node} aria-hidden />
                <span>{release.version}</span>
                <span className={styles.date}>
                  <When release={release} />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className={styles.releases}>
        {visible.length ? null : (
          <p className={styles.empty}>No changes of this kind yet.</p>
        )}
        {visible.map((release) => (
          <section
            key={release.version}
            id={release.version}
            className={styles.release}
          >
            <p className={styles.meta}>
              {release.version.startsWith("v") ? (
                <a href={RELEASES_URL + release.version}>{release.version}</a>
              ) : (
                <span>{release.version}</span>
              )}
              <span className={styles.date}>
                <When release={release} />
              </span>
            </p>
            <h2 className={styles.title}>{release.title}</h2>
            {release.summary && !shown && (
              <p className={styles.summary}>
                <Inline text={release.summary} />
              </p>
            )}
            <ul className={styles.changes}>
              {release.changes.map((change) => (
                <li key={change.text} data-kind={change.kind}>
                  <span className={styles.square} aria-hidden />
                  <span>
                    <span className={styles.kind}>
                      {KINDS.find((k) => k.kind === change.kind)!.label}:{" "}
                    </span>
                    <Inline text={change.text} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
