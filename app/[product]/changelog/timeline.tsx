"use client";

import { Chevron } from "@/app/assets/icons/chevron";
import { WebLink } from "@/components/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { glide } from "@/utils/glide";
import headings from "@/components/headings.module.css";
import {
  breaking,
  CLIENTS,
  has,
  inline,
  KINDS,
  label,
  number,
  type Client,
  type Kind,
  type Part,
  type Release,
} from "./releases";
import styles from "./changelog.module.css";

const dates = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function Inline({ parts }: { parts: Part[] }) {
  return parts.map(({ text, code, href, parts: inside }, i) => {
    if (code) return <code key={i}>{text}</code>;
    if (!inside) return text;
    const content = <Inline parts={inside} />;
    return href ? (
      <WebLink key={i} href={href}>
        {content}
      </WebLink>
    ) : (
      <strong key={i}>{content}</strong>
    );
  });
}

function Notes({ notes }: { notes: Release["changes"] }) {
  return notes.map((note, i) => (
    <p key={i}>
      <Inline parts={inline(note.text)} />
    </p>
  ));
}

type Option = { value: string; label: string; long?: string; off?: boolean };

/**
 * One group of filter buttons. A click shows the option's square for a moment
 * as confirmation; hover and focus preview it. Clicking the pressed option
 * again returns to "all".
 */
function Options({
  title,
  options,
  pressed,
  confirmed,
  onPick,
}: {
  title: string;
  options: Option[];
  pressed: string;
  confirmed?: string;
  onPick: (value: string) => void;
}) {
  return (
    <>
      <div className={styles.label}>{title}</div>
      <div className={styles.options}>
        {options.map(({ value, label, long, off }) => (
          <button
            key={value}
            type="button"
            data-show={value}
            disabled={off}
            aria-pressed={pressed === value}
            data-confirm={confirmed === value || undefined}
            onPointerEnter={(e) => delete e.currentTarget.dataset.quiet}
            onFocus={(e) => delete e.currentTarget.dataset.quiet}
            onClick={(e) => {
              e.currentTarget.dataset.quiet = "";
              onPick(value === pressed ? "all" : value);
            }}
          >
            {label}
            {long && <span className={styles.long}>{long}</span>}
            <span className={styles.marker} aria-hidden />
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * Keep filter URLs shareable without including unavailable categories. A
 * product that releases its clients separately also gets a filter by client,
 * and each of those releases carries its client's name and colour.
 *
 * A release opens on its highlights, or on what's new when it has none. The
 * other lists fold behind their counts, except breaking changes, which always
 * show, under the summary. A release with neither shows everything.
 * Picking a filter, or following a link to a folded list, opens it.
 */
export function Timeline({
  product,
  github,
  releases,
}: {
  product: string;
  github: string;
  releases: Release[];
}) {
  const [shown, setShown] = useState<Kind | "all">("all");
  const [client, setClient] = useState<Client | "all">("all");
  const [confirmation, setConfirmation] = useState<{
    param: string;
    value: string;
  }>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const entries = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | undefined>(undefined);
  const kinds = useMemo(
    () => [
      { value: "all", label: "All", long: " changes" },
      ...KINDS.map(({ kind, label }) => ({
        value: kind,
        label,
        off: !releases.some((r) => has(r, kind)),
      })),
    ],
    [releases],
  );
  const clients = useMemo(
    () => [
      { value: "all", label: "All" },
      ...CLIENTS.filter((c) => releases.some((r) => r.client === c.client)).map(
        ({ client, label }) => ({ value: client, label }),
      ),
    ],
    [releases],
  );

  useEffect(() => {
    const restore = () => {
      clearTimeout(timer.current);
      setConfirmation(undefined);
      const params = new URL(location.href).searchParams;
      const named = (options: Option[], param: string) =>
        options.find((o) => !o.off && o.value === params.get(param))?.value ??
        "all";
      setShown(named(kinds, "show") as Kind | "all");
      setClient(named(clients, "client") as Client | "all");
      const heading = document.getElementById(location.hash.slice(1));
      if (heading && entries.current?.contains(heading)) {
        heading.dataset.arrived = "";
        const fold = heading.closest("details");
        if (fold) fold.open = true;
      }
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => {
      clearTimeout(timer.current);
      stop.current?.();
      window.removeEventListener("popstate", restore);
    };
  }, [kinds, clients]);

  /** Apply one filter, keep it in the URL, and confirm it on its button. */
  function pick(param: "show" | "client", value: string) {
    if (value === (param === "show" ? shown : client)) return;
    update(param, value === "all" ? undefined : value);
    if (param === "show") setShown(value as Kind | "all");
    else setClient(value as Client | "all");
    clearTimeout(timer.current);
    setConfirmation({ param, value });
    timer.current = setTimeout(() => setConfirmation(undefined), 500);
    reveal();
  }

  function update(param: string, value?: string) {
    stop.current?.();
    const url = new URL(location.href);
    if (value) url.searchParams.set(param, value);
    else url.searchParams.delete(param);
    url.hash = "";
    history.pushState(null, "", url);
  }

  function reveal() {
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
      (client === "all" || !release.client || release.client === client) &&
      (shown === "all" || has(release, shown)),
  );
  return (
    <div className={styles.log} data-product={product}>
      <aside>
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter changes"
        >
          <Options
            title="Filters"
            options={kinds}
            pressed={shown}
            confirmed={
              confirmation?.param === "show" ? confirmation.value : undefined
            }
            onPick={(value) => pick("show", value)}
          />
          {clients.length > 2 && (
            <Options
              title="Client"
              options={clients}
              pressed={client}
              confirmed={
                confirmation?.param === "client"
                  ? confirmation.value
                  : undefined
              }
              onPick={(value) => pick("client", value)}
            />
          )}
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
        {visible.map(
          ({ version, client, date, title, summary, highlights, changes }) => (
            <section key={version} data-client={client}>
              <div className={styles.meta}>
                <WebLink
                  className={styles.version}
                  href={
                    inline(title).find((part) => part.href)?.href ??
                    `${github}/tag/${encodeURIComponent(version)}`
                  }
                >
                  {number(version)}
                  <svg viewBox="0 0 16 16" aria-hidden>
                    <path d="M4 12 12 4M5 4h7v7" />
                  </svg>
                </WebLink>
                <time dateTime={date}>{dates.format(new Date(date))}</time>
                {client && (
                  <span className={styles.client}>
                    {CLIENTS.find((c) => c.client === client)?.label}
                  </span>
                )}
              </div>
              <h2 id={version}>
                <a href={`#${version}`}>{label(title)}</a>
              </h2>
              {summary && shown === "all" && (
                <p>
                  <Inline parts={inline(summary)} />
                </p>
              )}
              {shown === "all" && (
                <Notes notes={changes.filter((c) => breaking(c.text))} />
              )}
              {(shown === "all" || shown === "new") &&
                highlights.map(({ title, text }) => (
                  <div key={title}>
                    <h3>{label(title)}</h3>
                    <p>
                      <Inline parts={inline(text)} />
                    </p>
                  </div>
                ))}
              {KINDS.map(({ kind, label }) => {
                const notes = changes.filter(
                  (c) =>
                    c.kind === kind && (shown !== "all" || !breaking(c.text)),
                );
                if (!notes.length || (shown !== "all" && kind !== shown))
                  return null;
                const id = `${version}-${kind}`;
                if (
                  highlights.length ||
                  (kind !== "new" && changes.some((c) => c.kind === "new"))
                )
                  return (
                    <details key={kind} open={kind === shown}>
                      <summary>
                        <h3 id={id}>{label}</h3>
                        <span className={styles.count}>{notes.length}</span>
                        <Chevron />
                      </summary>
                      <Notes notes={notes} />
                    </details>
                  );
                return (
                  <div key={kind}>
                    <h3 id={id}>
                      <a href={`#${id}`}>{label}</a>
                    </h3>
                    <Notes notes={notes} />
                  </div>
                );
              })}
            </section>
          ),
        )}
      </div>
    </div>
  );
}
