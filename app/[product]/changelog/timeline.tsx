"use client";

import { WebLink } from "@/components/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { glide } from "@/utils/glide";
import headings from "@/components/headings.module.css";
import {
  inline,
  KINDS,
  label,
  releaseTag,
  type Kind,
  type Release,
} from "./releases";
import styles from "./changelog.module.css";

const dates = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function Inline({ text }: { text: string }) {
  return inline(text).map((part, i) =>
    part.code ? (
      <code key={i}>{part.text}</code>
    ) : part.href ? (
      <WebLink key={i} href={part.href}>
        {part.text}
      </WebLink>
    ) : (
      part.text
    ),
  );
}

type Filter = Kind | "all";
const filters = [{ kind: "all" as const, label: "All" }, ...KINDS];

/** Keep filter URLs shareable without including unavailable categories. */
export function Timeline({
  product,
  github,
  releases,
}: {
  product: string;
  github: string;
  releases: Release[];
}) {
  const [shown, setShown] = useState<Filter>("all");
  const [confirmation, setConfirmation] = useState<Filter>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const entries = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const available = useMemo(
    () =>
      filters.filter(
        ({ kind }) =>
          kind === "all" ||
          releases.some((release) =>
            release.changes.some((change) => change.kind === kind),
          ),
      ),
    [releases],
  );

  useEffect(() => {
    const restore = () => {
      clearTimeout(timer.current);
      setConfirmation(undefined);
      const value = new URL(location.href).searchParams.get("show");
      setShown(available.find(({ kind }) => kind === value)?.kind ?? "all");
      const heading = document.getElementById(location.hash.slice(1));
      if (heading && entries.current?.contains(heading))
        heading.dataset.arrived = "";
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => {
      clearTimeout(timer.current);
      stop.current?.();
      window.removeEventListener("popstate", restore);
    };
  }, [available]);

  function select(kind: Filter) {
    const next = kind === shown ? "all" : kind;
    if (next === shown) return;
    stop.current?.();
    const url = new URL(location.href);
    if (next === "all") url.searchParams.delete("show");
    else url.searchParams.set("show", next);
    url.hash = "";
    history.pushState(null, "", url);
    setShown(next);
    clearTimeout(timer.current);
    setConfirmation(next);
    timer.current = setTimeout(() => setConfirmation(undefined), 500);
    const list = entries.current!;
    const top = list.getBoundingClientRect().top;
    if (top < 45) window.scrollBy(0, top - 85);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      list.getAnimations().forEach((animation) => animation.cancel());
      list.animate(
        [
          { opacity: 0.1, filter: "blur(2px)", transform: "translateY(4px)" },
          { opacity: 1, filter: "blur(0)", transform: "translateY(0)" },
        ],
        { duration: 310, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
  }

  function follow(event: React.MouseEvent<HTMLDivElement>) {
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (
      !link ||
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const heading = document.getElementById(link.hash.slice(1));
    if (!heading) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.href);
    stop.current?.();
    stop.current = glide(heading);
  }

  const visible = releases.filter(
    (release) =>
      shown === "all" || release.changes.some((c) => c.kind === shown),
  );
  return (
    <div className={styles.log} data-product={product}>
      <aside>
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter changes"
        >
          <div className={styles.label}>Filters</div>
          <div className={styles.options}>
            {filters.map(({ kind, label }) => (
              <button
                key={kind}
                type="button"
                data-show={kind}
                disabled={!available.some((k) => k.kind === kind)}
                aria-pressed={shown === kind}
                data-confirm={confirmation === kind || undefined}
                onPointerEnter={(e) => delete e.currentTarget.dataset.quiet}
                onFocus={(e) => delete e.currentTarget.dataset.quiet}
                onClick={(e) => {
                  e.currentTarget.dataset.quiet = "";
                  select(kind);
                }}
              >
                {label}
                {kind === "all" && (
                  <span className={styles.long}> changes</span>
                )}
                <span className={styles.marker} aria-hidden />
              </button>
            ))}
          </div>
        </div>
      </aside>
      <div
        ref={entries}
        className={`${styles.entries} ${headings.headings}`}
        onClick={follow}
        onAnimationEnd={(event) =>
          (event.target as Element)
            .closest("[data-arrived]")
            ?.removeAttribute("data-arrived")
        }
      >
        {visible.map(({ version, date, title, summary, changes }) => (
          <section key={version} className={date ? undefined : styles.pending}>
            <div className={styles.meta}>
              {date ? (
                <>
                  <WebLink
                    className={styles.version}
                    href={
                      inline(title).find((part) => part.href)?.href ??
                      `${github}/tag/${encodeURIComponent(releaseTag(product, version))}`
                    }
                  >
                    {version}
                    <svg viewBox="0 0 16 16" aria-hidden>
                      <path d="M4 12 12 4M5 4h7v7" />
                    </svg>
                  </WebLink>
                  <time dateTime={date}>{dates.format(new Date(date))}</time>
                </>
              ) : (
                <a className={styles.version} href="#Next">
                  Unreleased
                </a>
              )}
            </div>
            <h2 id={version}>
              <a href={`#${version}`}>{label(title)}</a>
            </h2>
            {summary && shown === "all" && (
              <p>
                <Inline text={summary} />
              </p>
            )}
            {KINDS.map(({ kind, label }) => {
              const notes = changes.filter((c) => c.kind === kind);
              if (!notes.length || (shown !== "all" && kind !== shown))
                return null;
              const id = `${version}-${kind}`;
              return (
                <div key={kind}>
                  <h3 id={id}>
                    <a href={`#${id}`}>{label}</a>
                  </h3>
                  {notes.map((note, i) => (
                    <p key={i}>
                      <Inline text={note.text} />
                    </p>
                  ))}
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
