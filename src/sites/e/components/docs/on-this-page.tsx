import { useEffect, useRef, useState } from "react";

type Props = { sections: { id: string; title: string; depth: number }[] };

/** Headings above this line count as read: 30% down the window, never above where a clicked anchor lands. */
const READING_FRACTION = 0.3;
const READING_MIN = 110;

/**
 * The page index beside a guide. The current section is the last heading that
 * has scrolled above the reading line (at the very bottom of the page, the last
 * heading in view), so the index follows what is being read rather than what
 * merely entered the window. The line covers two entries and its dot leads in
 * the direction of reading: scrolling down, it spans the previous and current
 * entries with the dot at the current one's bottom; scrolling up, it spans the
 * current and next entries with the dot at the current one's top. Before the
 * first scroll it covers the first entry alone, dot at its bottom. Only the
 * entry the dot is on is emphasized. When the
 * index is taller than the window it scrolls on its own and keeps the current
 * entry in view without moving the article. Reads scroll position from the
 * docs content area below the header, not the browser window.
 */
export function OnThisPage({ sections }: Props) {
  const [current, setCurrent] = useState(0);
  const [line, setLine] = useState({
    path: "",
    height: 0,
    top: 0,
    bottom: 0,
    end: 0,
  });
  const list = useRef<HTMLOListElement>(null);
  const index = useRef<HTMLElement>(null);

  useEffect(() => {
    const scroller = index.current?.closest(".e-doc-scroll");
    if (!(scroller instanceof HTMLElement)) return;
    let frame = 0;
    let mounted = true;
    let shown = -1;
    let lastY = scroller.scrollTop;
    let scrolled = false;
    let up = false;
    const headings = sections.map(({ id }) => document.getElementById(id));
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

    const measure = () => {
      frame = 0;
      const reading = Math.max(READING_MIN, innerHeight * READING_FRACTION);
      let at = 0;
      headings.forEach((heading, i) => {
        if (heading && heading.getBoundingClientRect().top <= reading) at = i;
      });
      const bottom =
        scroller.clientHeight + scroller.scrollTop >= scroller.scrollHeight - 2;
      if (bottom) {
        for (let i = headings.length - 1; i > at; i--) {
          const top = headings[i]?.getBoundingClientRect().top;
          if (top !== undefined && top < innerHeight) {
            at = i;
            break;
          }
        }
      }
      // Direction follows real movement; a jitter of a pixel or two keeps the last one.
      const delta = scroller.scrollTop - lastY;
      if (Math.abs(delta) > 2) {
        scrolled = true;
        up = delta < 0;
        lastY = scroller.scrollTop;
      }
      const last = headings.length - 1;
      const start = !scrolled ? 0 : up ? at : Math.max(0, at - 1);
      const end = !scrolled ? 0 : up ? Math.min(last, at + 1) : at;
      setCurrent(at);

      const rows = Array.from(list.current?.children ?? []) as HTMLElement[];
      if (!rows.length) return;
      // Measure link text, excluding padding, and share one path for the line and the dot.
      const positions = rows.map((row, i) => {
        const link = row.querySelector("a")!;
        const style = getComputedStyle(link);
        const top = row.offsetTop + parseFloat(style.paddingTop);
        const bottom =
          row.offsetTop + link.clientHeight - parseFloat(style.paddingBottom);
        return { top, bottom, x: sections[i].depth === 3 ? 16.5 : 0.5 };
      });
      let path = "";
      let distance = 0;
      const starts: number[] = [];
      const ends = positions.map(({ top, bottom, x }, i) => {
        if (i === 0) path = `M ${x} ${top}`;
        else {
          const previous = positions[i - 1];
          const middle = (previous.bottom + top) / 2;
          path += ` V ${middle} H ${x} V ${top}`;
          distance += top - previous.bottom + Math.abs(x - previous.x);
        }
        starts.push(distance);
        path += ` V ${bottom}`;
        distance += bottom - top;
        return distance;
      });
      const height = positions.at(-1)!.bottom;
      const next = {
        path,
        height,
        top: positions[start].top,
        bottom: height - positions[end].bottom,
        end: scrolled && up ? starts[at] : ends[at],
      };
      setLine((previous) =>
        previous.path === next.path &&
        previous.height === next.height &&
        previous.top === next.top &&
        previous.bottom === next.bottom &&
        previous.end === next.end
          ? previous
          : next,
      );

      // A long index scrolls itself so the current entry stays in view.
      const box = index.current;
      if (box && at !== shown && box.scrollHeight > box.clientHeight) {
        const row = rows[at].getBoundingClientRect();
        const view = box.getBoundingClientRect();
        const margin = 48;
        if (row.top < view.top + margin || row.bottom > view.bottom - margin)
          box.scrollTo({
            top: box.scrollTop + row.top - view.top - box.clientHeight / 3,
            behavior: reduceMotion.matches ? "auto" : "smooth",
          });
      }
      shown = at;
    };
    const schedule = () => {
      if (mounted && !frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(scroller);
    if (list.current) observer.observe(list.current);
    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    void document.fonts.ready.then(schedule);
    schedule();
    return () => {
      mounted = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      scroller.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <aside className="e-page-index" ref={index}>
      <nav aria-label="On this page">
        <p>On this page</p>
        <div className="e-index-track">
          <svg
            className="e-index-base-line"
            aria-hidden="true"
            width="18"
            height={line.height}
          >
            <path d={line.path} />
          </svg>
          {line.path && (
            <>
              <svg
                className="e-index-active-line"
                aria-hidden="true"
                width="18"
                height={line.height}
                style={{
                  clipPath: `inset(${line.top}px 0 ${line.bottom}px 0)`,
                }}
              >
                <path d={line.path} />
              </svg>
              <span
                className="e-index-dot"
                aria-hidden="true"
                style={{
                  offsetPath: `path('${line.path}')`,
                  offsetDistance: `${line.end}px`,
                }}
              />
            </>
          )}
          <ol ref={list}>
            {sections.map(({ id, title, depth }, i) => (
              <li key={id} data-depth={depth} data-active={i === current}>
                <a
                  href={"#" + id}
                  aria-current={i === current ? "location" : undefined}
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
