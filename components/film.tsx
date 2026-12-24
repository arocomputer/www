"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Playback } from "./playback";
import { GRID, SHADOW, Shapes, reshade, set } from "./shapes";
import { useZoom } from "./zoom";
import type { Shape } from "./solids";
import styles from "./film.module.css";

/**
 * A looping 3D drawing, filmed: the plane (app/(home)/components/plane.tsx). A
 * drawing gives `frame`, which says what's on screen at any moment of its
 * loop; Film plays it while half of it is in view, from `start` and then
 * on from wherever it stopped, so it never jumps away from the frame on
 * screen. It paints each frame into the same SVG elements rather than
 * re-rendering. No frame is even asked for while it's paused, out of view,
 * or in a hidden tab.
 *
 * Its play/pause and zoom buttons sit at its top right, as on the product
 * pages' animations; a click or tap anywhere else on it zooms too. Under reduced
 * motion it stays on `start`, and goes back to it if the setting is turned
 * on while it plays.
 * On a low battery, off the charger, it pauses itself where it is (a click
 * still plays it) and plays on once it's charging.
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

const LOW_BATTERY = 0.2;

/** The Battery Status API, which only Chromium has and TypeScript doesn't type. */
type Battery = EventTarget & { charging: boolean; level: number };
declare global {
  interface Navigator {
    getBattery?: () => Promise<Battery>;
  }
}

/** One layer as React renders it the first time; `paint` keeps it current after. */
function LayerView({ layer }: { layer: Layer }) {
  const fade = useId();
  // The grid fades toward its edges through a gradient on its stroke, not a
  // CSS mask: a masked layer is redrawn and composited on every frame the
  // camera moves, which dropped the drawing below 60fps.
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
  const figure = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const still = useRef(false);
  const pausedRef = useRef(false);
  const clock = useRef(start);
  const run = useRef(() => {});

  const show = useRef((t: number) => {
    if (svg.current) paint(svg.current, frame(t));
  });

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    let battery: Battery | undefined;
    let rested = false;
    let id = 0;
    let last = 0;
    const tick = (now: number) => {
      const step = last ? Math.min(0.05, (now - last) / 1000) * pace : 0;
      clock.current = (clock.current + step) % loop;
      show.current(clock.current);
      last = now;
      id = requestAnimationFrame(tick);
    };
    run.current = () => {
      cancelAnimationFrame(id);
      if (!seen || still.current || pausedRef.current) return;
      last = 0;
      id = requestAnimationFrame(tick);
    };
    const settle = () => {
      const reduced = motion.matches;
      if (reduced && !still.current) {
        clock.current = start;
        show.current(start);
      }
      still.current = reduced;
      run.current();
    };
    const power = () => {
      const low = battery && !battery.charging && battery.level <= LOW_BATTERY;
      if (low && !pausedRef.current) rested = true;
      else if (!low && rested) rested = false;
      else return;
      pausedRef.current = rested;
      setPaused(rested);
      run.current();
    };
    const watch = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        run.current();
      },
      { threshold: 0.5 },
    );
    settle();
    watch.observe(el);
    motion.addEventListener("change", settle);
    // Only Chromium tells a page about the battery; elsewhere the film plays
    // whatever the charge.
    let gone = false;
    void navigator.getBattery?.().then((found) => {
      if (gone) return;
      battery = found;
      battery.addEventListener("chargingchange", power);
      battery.addEventListener("levelchange", power);
      power();
    });
    return () => {
      gone = true;
      watch.disconnect();
      motion.removeEventListener("change", settle);
      battery?.removeEventListener("chargingchange", power);
      battery?.removeEventListener("levelchange", power);
      cancelAnimationFrame(id);
    };
  }, [loop, pace, start]);

  const toggle = () => {
    if (still.current) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    run.current();
  };
  const zoom = useZoom(figure, toggle);

  const first = frame(start);

  return (
    <figure
      ref={figure}
      {...zoom.props}
      className={`${styles.figure} ${zoom.props.className}`}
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
      <Playback paused={paused} toggle={toggle} zoom={zoom} />
      {zoom.backdrop}
    </figure>
  );
}
