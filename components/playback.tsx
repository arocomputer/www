"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pause } from "@/app/assets/icons/pause";
import { Play } from "@/app/assets/icons/play";
import { Zoom } from "@/app/assets/icons/zoom";
import styles from "./playback.module.css";
import swap from "./swap.module.css";

/** A typed passage followed by a hold, both in milliseconds. Omit speed to show it at once. */
type Cue = { text: string; delay?: number; speed?: number; hold: number };

const FADE = 600;

/** Find the visible passage at a point in the loop, including the pause before a reply. */
function position(script: readonly Cue[], elapsed: number) {
  for (const [step, { text, delay = 0, speed = 0, hold }] of script.entries()) {
    const duration = delay + text.length * speed + hold;
    if (elapsed < duration) {
      const count = speed
        ? Math.floor(Math.max(0, elapsed - delay) / speed)
        : text.length;
      return { step, text: text.slice(0, count), leaving: false };
    }
    elapsed -= duration;
  }
  return { step: script.length - 1, text: script.at(-1)!.text, leaving: true };
}

/** Keep one clock for typing, holds and the fade. Pause the window's CSS transitions with it. */
export function usePlayback(script: readonly Cue[]) {
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const [frame, setFrame] = useState(() => position(script, 0));

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(motion.matches);
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (stage.current) observer.observe(stage.current);
    return () => {
      motion.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  const playing = visible && !paused && !still;
  useLayoutEffect(() => {
    if (still) return;
    if (!playing) {
      // Only what's still moving: a finished fade is listed too, and playing
      // it again would start it over, so the text would flicker.
      const animations = (
        stage.current?.firstElementChild?.getAnimations({ subtree: true }) ?? []
      ).filter((animation) => animation.playState === "running");
      for (const animation of animations) animation.pause();
      return () => {
        for (const animation of animations) animation.play();
      };
    }
    const duration = script.reduce(
      (ms, cue) =>
        ms + (cue.delay ?? 0) + (cue.speed ?? 0) * cue.text.length + cue.hold,
      FADE,
    );
    let last = performance.now();
    let prior = position(script, clock.current);
    let id = 0;
    const tick = (now: number) => {
      clock.current =
        (clock.current + Math.min(80, Math.max(0, now - last))) % duration;
      last = now;
      const next = position(script, clock.current);
      if (
        next.step !== prior.step ||
        next.text !== prior.text ||
        next.leaving !== prior.leaving
      ) {
        setFrame(next);
        prior = next;
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, script, still]);

  const current = still
    ? { step: script.length - 1, text: script.at(-1)!.text, leaving: false }
    : frame;
  return {
    stage,
    ...current,
    still,
    paused,
    toggle: () => setPaused((value) => !value),
  };
}

/**
 * An animation's buttons, at its top right: play/pause, and zoom when given
 * `zoom` (from `useZoom`). Under reduced motion only zoom shows.
 */
export function Playback({
  paused,
  toggle,
  zoom,
}: Pick<ReturnType<typeof usePlayback>, "paused" | "toggle"> & {
  zoom?: { zoomed: boolean; toggle: () => void };
}) {
  return (
    <div className={styles.controls}>
      <button
        type="button"
        className={`${styles.control} ${styles.play}`}
        aria-label={paused ? "Play the example" : "Pause the example"}
        onClick={toggle}
      >
        <span className={swap.swap} data-swapped={paused || undefined}>
          <Pause />
          <Play />
        </span>
      </button>
      {zoom && (
        <button
          type="button"
          className={styles.control}
          aria-label={zoom.zoomed ? "Zoom out" : "Zoom in"}
          aria-pressed={zoom.zoomed}
          aria-keyshortcuts="F"
          onClick={zoom.toggle}
        >
          <span className={swap.swap} data-swapped={zoom.zoomed || undefined}>
            <Zoom />
            <Zoom out />
          </span>
        </button>
      )}
    </div>
  );
}
