"use client";

import { useEffect, useRef, useState } from "react";

type Props = { sections: { id: string; title: string; depth: number }[] };

/** Follow document scroll with one scheduled measurement; links remain ordinary anchors. */
export function OnThisPage({ sections }: Props) {
  const [active, setActive] = useState(0);
  const [lastVisible, setLastVisible] = useState(0);
  const [line, setLine] = useState({
    path: "",
    height: 0,
    top: 0,
    bottom: 0,
    end: 0,
  });
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let frame = 0;
    let mounted = true;
    let previousScroll = window.scrollY;
    let scrollingDown = false;
    const measure = () => {
      frame = 0;
      if (window.scrollY !== previousScroll) {
        scrollingDown = window.scrollY > previousScroll;
        previousScroll = window.scrollY;
      }
      let index = 0;
      sections.forEach(({ id }, i) => {
        const heading = document.getElementById(id);
        if (heading && heading.getBoundingClientRect().top <= 150) index = i;
      });
      if (
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 4
      )
        index = sections.length - 1;
      setActive(index);
      let last = index;
      sections.forEach(({ id }, i) => {
        const heading = document.getElementById(id);
        if (
          i >= index &&
          heading &&
          heading.getBoundingClientRect().top < window.innerHeight - 40
        )
          last = i;
      });
      setLastVisible(last);
      const rows = Array.from(list.current?.children ?? []) as HTMLElement[];
      if (!rows.length) return;
      // A fixed square-step path keeps its shape while the visible window slides over it.
      const path = rows
        .map((row, i) => {
          const x = sections[i].depth === 3 ? 16.5 : 0.5;
          return `${i === 0 ? "M" : "H"} ${x}${i === 0 ? ` ${row.offsetTop}` : ""} V ${row.offsetTop + row.offsetHeight}`;
        })
        .join(" ");
      const height = list.current!.offsetHeight;
      const top = rows[index].offsetTop + 8;
      const bottom =
        height - rows[last].offsetTop - rows[last].offsetHeight + 8;
      // Distances include each horizontal step; the dot must follow the track, not cut diagonally.
      let distance = 0;
      let start = 0;
      let finish = 0;
      rows.forEach((row, i) => {
        if (i > 0 && sections[i].depth !== sections[i - 1].depth)
          distance += 16;
        if (i === index) start = distance + 8;
        distance += row.offsetHeight;
        if (i === last) finish = distance - 8;
      });
      const end = scrollingDown ? finish : start;
      setLine((previous) =>
        previous.path === path &&
        previous.height === height &&
        previous.top === top &&
        previous.bottom === bottom &&
        previous.end === end
          ? previous
          : { path, height, top, bottom, end },
      );
    };
    const schedule = () => {
      if (mounted && !frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    if (list.current) observer.observe(list.current);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    void document.fonts.ready.then(schedule);
    schedule();
    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <aside className="e-page-index">
      <nav aria-label="On this page">
        <p>On this page</p>
        <div className="e-index-track">
          <svg
            className="e-index-active-line"
            aria-hidden="true"
            width="18"
            height={line.height}
            style={{ clipPath: `inset(${line.top}px 0 ${line.bottom}px 0)` }}
          >
            <path d={line.path} />
          </svg>
          {line.path && (
            <span
              className="e-index-dot"
              aria-hidden="true"
              style={{
                offsetPath: `path('${line.path}')`,
                offsetDistance: `${line.end}px`,
              }}
            />
          )}
          <ol ref={list}>
            {sections.map(({ id, title, depth }, i) => (
              <li
                key={id}
                data-depth={depth}
                data-active={i >= active && i <= lastVisible}
              >
                <a
                  href={"#" + id}
                  aria-current={active === i ? "location" : undefined}
                >
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </aside>
  );
}
