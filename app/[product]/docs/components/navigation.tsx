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

/** Each guide owns one collapsible list. Inactive links stay out of the tab order. */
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
  const toggle = useRef<HTMLButtonElement>(null);
  const current = useRef<HTMLAnchorElement>(null);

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
      className={`${styles.navigation} ${entrance.cascade}`}
      data-open={open}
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
      <Link className={styles.back} href={`/${product}`}>
        <Arrow back /> {name}
      </Link>
      <button
        className={styles.toggle}
        type="button"
        aria-expanded={open}
        aria-controls="contents"
        ref={toggle}
        onClick={() => setOpen(!open)}
      >
        <Book /> Contents
      </button>
      <aside className={styles.menu}>
        <Search
          product={product}
          name={name}
          onNavigate={() => setOpen(false)}
        />
        <nav
          id="contents"
          aria-label={`${name} documentation`}
          className={`${styles.contents} ${entrance.appear}`}
        >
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
