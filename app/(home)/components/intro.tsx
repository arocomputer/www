"use client";

import { useEffect, useRef } from "react";
import block from "@/app/assets/block/light.svg";
import { PLAYED } from "@/utils/intro";
import styles from "./intro.module.css";

/**
 * The flicker, as [colour, lit ms, dark ms]: each colour stutters on and off
 * at uneven beats, like a light catching, and the last orange stays on.
 */
const FLICKER: [string, number, number][] = [
  ["--orange", 60, 50],
  ["--orange", 40, 90],
  ["--orange", 110, 45],
  ["--blue", 50, 35],
  ["--blue", 90, 55],
  ["--yellow", 45, 40],
  ["--yellow", 30, 70],
  ["--yellow", 80, 50],
  ["--orange", 35, 45],
  ["--orange", 160, 0],
];
const FLY_MS = 720;
const ENTER_AT = 0.35;
const SETTLE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * The homepage's first-launch intro: Aro's block, large in the middle of an
 * empty page, flickers like a light catching, in orange, blue, yellow and
 * orange again, then glides into its place at the top of the page, settling
 * into its own black or white, while the empty layer behind it fades away
 * and the page starts to enter top to bottom, as the first page of a visit
 * does. Render it
 * before <Page>.
 *
 * <html data-intro> moves through "run" (the page held back) and "land" (the
 * page entering, the logo still hidden under the flying block), then comes
 * off as the real logo takes over (page.module.css).
 */
export function Intro() {
  const layer = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = mark.current;
    const back = layer.current;
    if (html.dataset.intro !== "run" || !el || !back) return;
    sessionStorage.setItem(PLAYED, "1");
    const timers: number[] = [];
    const at = (ms: number, run: () => void) =>
      timers.push(window.setTimeout(run, ms));

    let t = 0;
    for (const [colour, lit, dark] of FLICKER) {
      at(t, () => {
        el.style.setProperty("--mark", `var(${colour})`);
        el.dataset.on = "true";
      });
      if (dark) at(t + lit, () => delete el.dataset.on);
      t += lit + dark;
    }

    at(t, () => {
      const logo = document.querySelector<HTMLElement>("[data-logo]");
      if (!logo) return finish();
      const from = el.getBoundingClientRect();
      const to = logo.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      el.dataset.fly = "true";
      el.style.removeProperty("--mark");
      el.animate(
        [
          { transform: "none" },
          {
            transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})`,
          },
        ],
        { duration: FLY_MS, easing: SETTLE, fill: "forwards" },
      );
      back.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: FLY_MS * 0.6,
        easing: "ease-out",
        fill: "forwards",
      });
      at(FLY_MS * ENTER_AT, () => (html.dataset.intro = "land"));
      at(FLY_MS, finish);
    });

    /** Hands over to the real logo, already in place. */
    function finish() {
      const logo = document.querySelector<HTMLElement>("[data-logo]");
      if (logo) logo.style.animation = "none";
      delete html.dataset.intro;
    }

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <>
      <div className={styles.intro} aria-hidden>
        <div ref={layer} className={styles.layer} />
        <div
          ref={mark}
          className={styles.mark}
          style={{
            maskImage: `url(${block.src})`,
            WebkitMaskImage: `url(${block.src})`,
            ["--mark" as string]: "var(--orange)",
          }}
        />
      </div>
    </>
  );
}
