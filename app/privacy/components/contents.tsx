"use client";

import { useEffect, useRef } from "react";
import styles from "./contents.module.css";

/** Each section's name sits on a row this tall; the ticks run between rows. */
const ROW = 34;
/** Seven ticks to a row, as on the old site. */
const PITCH = ROW / 7;
/**
 * The bump's spring, in ticks: how stiff it pulls toward where you're reading
 * and how much it's held back. Under-damped, so when the page stops it runs a
 * little past and settles back, a small bounce.
 */
const STIFFNESS = 210;
const DAMPING = 17;

/**
 * "On this page": the policy's sections in the margin, beside one continuous
 * column of ticks. A bump in the ticks, longer and in full ink where the rest
 * are short and grey, marks where you're reading: it sits on the section
 * you're in and slides toward the next one as you read through it, so it's
 * halfway between two names halfway through a section. It rides a spring:
 * it stretches out while the page moves, and when the page stops it runs a
 * little past and bounces back to rest. The section you're in is named in
 * ink.
 * Reading position is a line 28% of the way down the screen, where a jump from the list lands each heading; near the
 * end of the page the line eases lower, so the last short sections still get
 * their turn. Clicking a name jumps there. Under reduced motion the bump jumps
 * there, with no spring.
 */
export function Contents({
  sections,
}: {
  sections: { id: string; heading: string }[];
}) {
  const nav = useRef<HTMLElement>(null);
  const span = (sections.length - 1) * ROW;
  const count = Math.round(span / PITCH) + 1;

  useEffect(() => {
    const root = nav.current;
    if (!root) return;
    const ticks = [...root.querySelectorAll<HTMLElement>("[data-tick]")];
    const links = [...root.querySelectorAll<HTMLAnchorElement>("a")];
    const headings = sections.map((s) => document.getElementById(s.id)!);
    const end = root.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    /** A section picked from the list wins until the reader scrolls by hand. */
    let picked: HTMLElement | undefined;
    let position: number | undefined;
    let velocity = 0;
    let last = 0;
    let frame = 0;

    const update = (time: number) => {
      frame = 0;
      const scrollMax = document.documentElement.scrollHeight - innerHeight;
      const tops = headings.map((h) => scrollY + h.getBoundingClientRect().top);
      const bottom = scrollY + end.getBoundingClientRect().bottom;
      const line = innerHeight * 0.28;
      const near =
        scrollMax > 0
          ? Math.max(0, Math.min(1, 1 - (scrollMax - scrollY) / innerHeight))
          : 0;
      const ease = near * near * (3 - 2 * near);
      let reading =
        scrollY + line + ease * Math.max(0, bottom - (scrollMax + line));
      if (picked) {
        const top = picked.getBoundingClientRect().top;
        if (top >= 0 && top < innerHeight) reading = scrollY + top;
      }
      let current = 0;
      tops.forEach((top, i) => {
        if (reading >= top - 1) current = i;
      });
      const next = tops[current + 1] ?? bottom;
      const through =
        current === tops.length - 1
          ? 0
          : Math.min(
              1,
              Math.max(0, (reading - tops[current]) / (next - tops[current])),
            );
      const target = ((current + through) * ROW) / PITCH;
      links.forEach((link, i) =>
        link.toggleAttribute("data-current", i === current),
      );

      if (position === undefined || reduced.matches) {
        position = target;
        velocity = 0;
      }
      // The spring, in small steps so a slow frame can't throw it.
      let elapsed = (last ? Math.min(64, time - last) : 16) / 1000;
      last = time;
      while (elapsed > 0) {
        const dt = Math.min(elapsed, 1 / 240);
        velocity += (STIFFNESS * (target - position) - DAMPING * velocity) * dt;
        position += velocity * dt;
        elapsed -= dt;
      }
      const moving =
        Math.abs(target - position) > 0.004 || Math.abs(velocity) > 0.02;
      if (!moving) {
        position = target;
        velocity = 0;
      }
      const spread = 1.15 + Math.min(2.4, Math.abs(velocity) * 0.07);
      ticks.forEach((tick, i) => {
        const d = (i - position!) / spread;
        tick.style.setProperty("--glow", Math.exp(-0.5 * d * d).toFixed(3));
      });
      if (moving) frame = requestAnimationFrame(update);
      else last = 0;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const byHand = () => {
      picked = undefined;
      schedule();
    };
    const onPick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (!link) return;
      event.preventDefault();
      picked = document.getElementById(link.hash.slice(1)) ?? undefined;
      picked?.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth" });
      history.replaceState(history.state, "", link.hash);
      schedule();
    };

    root.addEventListener("click", onPick);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    addEventListener("wheel", byHand, { passive: true });
    addEventListener("touchstart", byHand, { passive: true });
    addEventListener("keydown", byHand);
    void document.fonts.ready.then(schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("click", onPick);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      removeEventListener("wheel", byHand);
      removeEventListener("touchstart", byHand);
      removeEventListener("keydown", byHand);
    };
  }, [sections]);

  return (
    <nav ref={nav} className={styles.contents} aria-labelledby="contents-title">
      <div className={styles.rail}>
        <p id="contents-title" className={styles.title}>
          On this page
        </p>
        <div className={styles.list}>
          <span className={styles.ticks} aria-hidden>
            {Array.from({ length: count }, (_, i) => (
              <i key={i} data-tick style={{ top: i * PITCH }} />
            ))}
          </span>
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`}>
              {section.heading}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
