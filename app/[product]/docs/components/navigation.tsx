"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";
import { Arrow } from "@/app/assets/icons/arrow";
import { Book } from "@/app/assets/icons/book";
import { guidePath, type Collection } from "@/utils/guides";
import { Search } from "./search";
import entrance from "@/components/entrance.module.css";
import styles from "./navigation.module.css";

type Heading = { heading: string; id: string };

/**
 * The docs' way around: a link back to the product, search, and every guide
 * with the open one's sections. Each guide owns one collapsible list;
 * inactive links stay out of the tab order.
 *
 * Wide, it all sits in the left margin. Narrower (880px and down) it's a
 * bar that sticks to the top once scrolled to, naming the guide you're in:
 * the way back, Contents and Search are always one tap away. Contents rises
 * as a sheet from the bottom, marking the section you're reading; tapping
 * outside, Escape, a link or a swipe down puts it away.
 */
export function Navigation({
  docs,
  outlines,
}: {
  docs: Collection;
  outlines: Heading[][];
}) {
  const { product, name, guides } = docs;
  const { slug } = useParams<{ slug: string }>();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const current = useRef<HTMLAnchorElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const guide = guides.find((entry) => entry.slug === slug);
  const outline = outlines[guides.findIndex((entry) => entry.slug === slug)];

  useEffect(() => {
    const check = () =>
      setStuck((bar.current?.getBoundingClientRect().top ?? 1) <= 0.5);
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    if (!open || !matchMedia("(max-width: 880px)").matches) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [open]);

  /** Open or close the contents, marking the section whose heading was last scrolled past. */
  function show(next: boolean) {
    if (next) {
      const passed = (outline ?? []).filter(
        ({ id }) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <
          innerHeight * 0.3,
      );
      setReading(passed.at(-1)?.id ?? null);
    }
    setOpen(next);
  }

  /** A swipe down from the sheet's top puts it away. */
  const swipe = useRef<number | null>(null);
  const drag = {
    onTouchStart(event: React.TouchEvent) {
      swipe.current =
        (sheet.current?.scrollTop ?? 0) <= 0 ? event.touches[0].clientY : null;
    },
    onTouchMove(event: React.TouchEvent) {
      if (swipe.current === null || !sheet.current) return;
      const down = Math.max(0, event.touches[0].clientY - swipe.current);
      sheet.current.style.translate = `0 ${down}px`;
    },
    onTouchEnd(event: React.TouchEvent) {
      if (swipe.current === null || !sheet.current) return;
      const down = event.changedTouches[0].clientY - swipe.current;
      sheet.current.style.translate = "";
      swipe.current = null;
      if (down > 80) setOpen(false);
    },
  };

  useEffect(() => {
    const link = current.current;
    if (!link) return;
    const nav = link.parentElement!;
    const reveal = (event?: TransitionEvent) => {
      if (event && event.propertyName !== "grid-template-rows") return;
      if (!nav.clientHeight || nav.scrollHeight <= nav.clientHeight) return;
      const tree = link.nextElementSibling!;
      const top = link.offsetTop;
      const bottom = top + link.offsetHeight + tree.clientHeight;
      if (top < nav.scrollTop || bottom > nav.scrollTop + nav.clientHeight) {
        nav.scrollTop = Math.min(top - 12, bottom - nav.clientHeight + 12);
      }
    };
    reveal();
    nav.addEventListener("transitionend", reveal);
    return () => nav.removeEventListener("transitionend", reveal);
  }, [slug]);

  return (
    <div
      ref={bar}
      className={`${styles.navigation} ${entrance.cascade}`}
      data-open={open}
      data-stuck={stuck || undefined}
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          open &&
          !event.currentTarget.querySelector("dialog[open]")
        ) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <Link className={styles.back} href={`/${product}`} data-back>
        <Arrow back /> {name}
      </Link>
      {guide && (
        <span className={styles.title} aria-hidden>
          {guide.title}
        </span>
      )}
      <button
        className={styles.toggle}
        type="button"
        aria-expanded={open}
        aria-controls="contents"
        aria-label="Contents"
        ref={toggle}
        onClick={() => show(!open)}
      >
        <Book /> <span>Contents</span>
      </button>
      {open && (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Close contents"
          tabIndex={-1}
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={styles.menu}>
        <Search
          product={product}
          name={name}
          onNavigate={() => setOpen(false)}
        />
        <nav
          id="contents"
          ref={sheet}
          aria-label={`${name} documentation`}
          className={`${styles.contents} ${entrance.appear}`}
          {...drag}
        >
          <span className={styles.handle} aria-hidden />
          {guides.map((guide, index) => {
            const selected = slug === guide.slug;
            const GuideLink = selected ? "a" : Link;
            return (
              <Fragment key={guide.slug}>
                {guide.group && (
                  <div className={styles.group}>{guide.group}</div>
                )}
                <GuideLink
                  href={guidePath(product, guide.slug)}
                  ref={selected ? current : null}
                  onClick={() => setOpen(false)}
                  aria-current={selected ? "page" : undefined}
                >
                  {guide.title}
                </GuideLink>
                <div className={styles.branch} inert={!selected}>
                  <ul aria-label="On this page" className={styles.sections}>
                    {outlines[index].map(({ id, heading }) => (
                      <li key={id}>
                        <a
                          href={guidePath(product, guide.slug) + "#" + id}
                          aria-current={
                            selected && open && id === reading
                              ? "location"
                              : undefined
                          }
                          onClick={() => setOpen(false)}
                        >
                          {heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </Fragment>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
