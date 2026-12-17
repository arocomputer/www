"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GRID, SHADOW, Shapes, reshade, set } from "./shapes";
import type { Shape } from "./solids";
import styles from "./film.module.css";

/**
 * A looping 3D drawing, filmed: the homepage's plane. A
 * drawing gives `frame`, which says what's on screen at any moment of its
 * loop; Film plays it while half of it is in view, from `start` and then
 * on from wherever it stopped, so it never jumps away from the frame on
 * screen. It paints each frame into the same SVG elements rather than
 * re-rendering. Nothing is drawn while it's paused, out of view, or in a
 * hidden tab.
 *
 * Clicking it pauses or plays it; while the pointer moves over it a
 * play/pause button shows in the middle. Under reduced motion it stays on
 * `start`.
 */

/** Every film is drawn in this frame, in SVG units. */
export const W = 720;
export const H = 420;

/**
 * One layer of a frame, painted in order: the floor's grid; a soft shadow
 * (two outlines, from `softShadow`); or shapes from `draw`. A drawing must
 * give the same layers, in the same order, in every frame. A layer marked
 * `part` fades with the `--parts` variable.
 */
export type Layer =
  | { grid: string }
  | { shadow: [string, string]; part?: boolean }
  | { shapes: Shape[] };

/** What's on screen at one moment: the camera's transform, the layers, and any CSS variables to set on the drawing. */
export type Frame = {
  transform: string;
  layers: Layer[];
  vars?: Record<string, number>;
};

/** How long the play/pause button stays after the pointer last moved. */
const IDLE_MS = 1600;

/** One layer as React renders it the first time; `paint` keeps it current after. */
function LayerView({ layer }: { layer: Layer }) {
  const fade = useId();
  // The grid fades toward its edges through a gradient on its stroke, not a
  // CSS mask: a masked layer is redrawn and composited on every frame the
  // camera moves, which dropped the homepage below 60fps.
  if ("grid" in layer)
    return (
      <g className={GRID}>
        <radialGradient id={fade}>
          <stop offset="0.3" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <path d={layer.grid} stroke={`url(#${fade})`} />
      </g>
    );
  if ("shadow" in layer)
    return (
      <g className={SHADOW} data-part={layer.part || undefined}>
        <path d={layer.shadow[0]} />
        <path d={layer.shadow[1]} />
      </g>
    );
  return <Shapes shapes={layer.shapes} />;
}

/** Draws a frame into the SVG that Film rendered, changing its elements in place. */
function paint(svg: SVGSVGElement, frame: Frame) {
  const camera = svg.firstElementChild as SVGGElement;
  camera.setAttribute("transform", frame.transform);
  frame.layers.forEach((layer, n) => {
    const el = camera.children[n] as SVGGElement;
    if ("grid" in layer) set(el.lastElementChild!, "d", layer.grid);
    else if ("shadow" in layer) {
      set(el.children[0], "d", layer.shadow[0]);
      set(el.children[1], "d", layer.shadow[1]);
    } else reshade(el, layer.shapes);
  });
  for (const [name, value] of Object.entries(frame.vars ?? {}))
    svg.style.setProperty(name, String(value));
}

export function Film({
  label,
  loop,
  start,
  frame,
  pace = 1,
}: {
  /** What the drawing shows, for screen readers. */
  label: string;
  /** The loop's length, in seconds. */
  loop: number;
  /** The moment shown before the script runs and under reduced motion, and where playing starts. */
  start: number;
  frame: (t: number) => Frame;
  /** Seconds of loop per real second. */
  pace?: number;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [paused, setPaused] = useState(false);
  const [showing, setShowing] = useState(false);
  const still = useRef(false);
  const pausedRef = useRef(false);
  const clock = useRef(start);
  const idle = useRef(0);

  const show = useRef((t: number) => {
    if (svg.current) paint(svg.current, frame(t));
  });

  useEffect(() => {
    const el = svg.current;
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!el || still.current) return;
    let id = 0;
    let last = 0;
    const tick = (now: number) => {
      if (!pausedRef.current) {
        const step = last ? Math.min(0.05, (now - last) / 1000) * pace : 0;
        clock.current = (clock.current + step) % loop;
        show.current(clock.current);
      }
      last = now;
      id = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(id);
        if (!entry.isIntersecting) return;
        last = 0;
        id = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(id);
    };
  }, [loop, pace]);

  const wake = () => {
    setShowing(true);
    clearTimeout(idle.current);
    idle.current = window.setTimeout(() => setShowing(false), IDLE_MS);
  };
  const sleep = () => {
    clearTimeout(idle.current);
    setShowing(false);
  };
  useEffect(() => () => clearTimeout(idle.current), []);

  const toggle = () => {
    if (still.current) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    wake();
  };

  const first = frame(start);

  return (
    <figure
      className={styles.figure}
      onClick={toggle}
      // A double click would otherwise select the words around the drawing.
      onMouseDown={(event) => event.detail > 1 && event.preventDefault()}
      onPointerMove={wake}
      onPointerLeave={sleep}
      data-showing={showing || undefined}
    >
      <svg
        ref={svg}
        className={styles.drawing}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
        style={first.vars as React.CSSProperties}
      >
        <g transform={first.transform}>
          {first.layers.map((layer, n) => (
            <LayerView key={n} layer={layer} />
          ))}
        </g>
      </svg>
      <button
        type="button"
        className={styles.control}
        aria-label={paused ? "Play the drawing" : "Pause the drawing"}
        onClick={(event) => {
          event.stopPropagation();
          toggle();
        }}
        onFocus={wake}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {paused ? (
            <path d="M8 5.5v13l10.5-6.5z" />
          ) : (
            <path d="M8 5.5v13M16 5.5v13" />
          )}
        </svg>
      </button>
    </figure>
  );
}
