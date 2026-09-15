"use client";

import { useEffect, useRef, useState } from "react";

type Props = { sections: { id: string; title: string; depth: number }[] };

/** Follow document scroll with one scheduled measurement; links remain ordinary anchors. */
export function OnThisPage({ sections }: Props) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let frame = 0;
    let mounted = true;
    const measure = () => {
      frame = 0;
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

  // Highlight the parent and the path down to the active subsection.
  let parent = active;
  while (parent > 0 && sections[parent].depth > 2) parent--;

  return (
    <aside className="e-page-index">
      <nav aria-label="On this page">
        <p>On this page</p>
        <div className="e-index-track">
          <ol ref={list}>
            {sections.map(({ id, title, depth }, i) => (
              <li
                key={id}
                data-depth={depth}
                data-active={i >= parent && i <= active}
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
