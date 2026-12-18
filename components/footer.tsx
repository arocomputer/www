"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./footer.module.css";

/**
 * Each letter of the wordmark (app/assets/wordmark): its outline, where it
 * sits left to right, and the corners that get a node. The paths are the
 * wordmark's own; the nodes sit on its sharp corners and, on the curves,
 * where they meet the straight edges.
 */
const LETTERS = [
  {
    span: [0, 88],
    d: "M0 100L37.5 0L50.5 0L88 100L71.45 100L64.6 81.75L23.4 81.75L16.55 100ZM28.84 67.25L59.16 67.25L44 26.81Z",
    nodes: [
      [0, 100],
      [37.5, 0],
      [50.5, 0],
      [88, 100],
      [71.45, 100],
      [64.6, 81.75],
      [23.4, 81.75],
      [16.55, 100],
      [28.84, 67.25],
      [59.16, 67.25],
      [44, 26.81],
    ],
  },
  {
    span: [96, 146],
    d: "M96 100L96 26L146 26L146 40.5L126 40.5C116 40.5 112 44.5 112 54.5L112 100Z",
    nodes: [
      [96, 100],
      [96, 26],
      [146, 26],
      [146, 40.5],
      [126, 40.5],
      [112, 54.5],
      [112, 100],
    ],
  },
  {
    span: [150, 226.4],
    d: "M150 63A38.2 38.2 0 1 1 226.4 63A38.2 38.2 0 1 1 150 63ZM166.5 63A21.7 23.7 0 1 0 209.9 63A21.7 23.7 0 1 0 166.5 63Z",
    nodes: [
      [150, 63],
      [188.2, 24.8],
      [226.4, 63],
      [188.2, 101.2],
      [166.5, 63],
      [188.2, 39.3],
      [209.9, 63],
      [188.2, 86.7],
    ],
  },
];

/** The space between two letters the wordmark doesn't set side by side. */
const GAP = 8;

/**
 * Where each letter's left edge goes for a given order. Letters in their
 * wordmark order keep the wordmark's own spacing; any other pair gets GAP.
 */
function slots(order: number[]) {
  const at: number[] = [];
  let x = 0;
  order.forEach((i, n) => {
    const prev = order[n - 1];
    if (n > 0)
      x += i === prev + 1 ? LETTERS[i].span[0] - LETTERS[prev].span[1] : GAP;
    at[i] = x;
    x += LETTERS[i].span[1] - LETTERS[i].span[0];
  });
  return at;
}

/** A letter being dragged: which, where its left edge started, and the pointer's start. */
type Drag = {
  i: number;
  from: number;
  pointer: number;
  scale: number;
  x: number;
};

/** How long the entrance takes, to the end of the last letter's hatch (footer.module.css). */
const DRAW_MS = 2 * 160 + 1100;

/**
 * The footer every page ends with: Aro's wordmark, centred and large, drawn
 * as a technical drawing in grey: outlines, a diagonal hatch, and a node on
 * each corner. The first time it scrolls into view, its letters trace
 * themselves in one after another; until they're done, the wordmark ignores
 * the pointer. Then a letter under the pointer comes up in blue, and can be
 * dragged sideways to reorder the letters; the others slide
 * aside to make room. Without script or under reduced motion it is simply
 * drawn. A page that marks an element `data-bare` gets no footer
 * (footer.module.css): pages that fill the screen, or have their own end.
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const [order, setOrder] = useState([0, 1, 2]);
  const [drag, setDrag] = useState<Drag | null>(null);
  const at = slots(order);

  const grab = (i: number) => (event: React.PointerEvent<SVGGElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const svg = event.currentTarget.ownerSVGElement!;
    const scale = svg.viewBox.baseVal.width / svg.clientWidth;
    setDrag({ i, from: at[i], pointer: event.clientX, scale, x: at[i] });
  };

  const move = (event: React.PointerEvent<SVGGElement>) => {
    if (!drag) return;
    const x = drag.from + (event.clientX - drag.pointer) * drag.scale;
    setDrag({ ...drag, x });
    const centre = (i: number) =>
      (i === drag.i ? x : at[i]) +
      (LETTERS[i].span[1] - LETTERS[i].span[0]) / 2;
    const next = [...order].sort((a, b) => centre(a) - centre(b));
    if (next.some((i, n) => i !== order[n])) setOrder(next);
  };

  const drop = () => setDrag(null);

  useEffect(() => {
    const footer = ref.current;
    if (!footer) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    footer.dataset.state = "waiting";
    let done = 0;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        // The trace's dashes only measure true without a non-scaling stroke,
        // so while it draws, its stroke is sized to 1px by hand.
        const svg = footer.firstElementChild as SVGSVGElement;
        const hairline = svg.viewBox.baseVal.width / svg.clientWidth;
        footer.style.setProperty("--hairline", String(hairline));
        footer.dataset.state = "drawing";
        done = window.setTimeout(() => delete footer.dataset.state, DRAW_MS);
      },
      { threshold: 0.4 },
    );
    seen.observe(footer);
    return () => {
      seen.disconnect();
      clearTimeout(done);
    };
  }, []);

  return (
    <footer ref={ref} className={styles.footer}>
      <svg
        className={styles.wordmark}
        viewBox="-1 -1 228.4 103.2"
        role="img"
        aria-label="Aro"
      >
        <defs>
          {["footer-hatch", "footer-hatch-lit"].map((id) => (
            <pattern
              key={id}
              id={id}
              width="2.5"
              height="2.5"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line x1="0" y1="0" x2="0" y2="2.5" />
            </pattern>
          ))}
        </defs>
        {LETTERS.map(({ d, nodes, span }, i) => (
          <g
            key={d}
            className={styles.letter}
            data-lifted={drag?.i === i || undefined}
            style={
              {
                "--i": i,
                transform: `translateX(${(drag?.i === i ? drag.x : at[i]) - span[0]}px)`,
              } as React.CSSProperties
            }
            onPointerDown={grab(i)}
            onPointerMove={move}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <rect
              className={styles.hit}
              x={span[0] - GAP / 2}
              y={-1}
              width={span[1] - span[0] + GAP}
              height={103.2}
            />
            <path className={styles.hatch} d={d} fillRule="evenodd" />
            <path className={styles.outline} d={d} pathLength={1} />
            {nodes.map(([x, y]) => (
              <rect
                key={`${x},${y}`}
                className={styles.node}
                x={x - 0.8}
                y={y - 0.8}
                width={1.6}
                height={1.6}
              />
            ))}
          </g>
        ))}
      </svg>
    </footer>
  );
}
