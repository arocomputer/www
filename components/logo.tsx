"use client";

import { useEffect, useRef } from "react";
import logoDark from "@/app/assets/block/block.dark.svg";
import logoLight from "@/app/assets/block/block.light.svg";
import styles from "./logo.module.css";

/**
 * Aro's block, black on light and white on dark. With a fine pointer it tilts
 * up to 8° toward the cursor and eases back when the cursor leaves the page;
 * it holds still under reduced motion. `data-logo` lets the homepage's intro
 * find it to land in its place.
 */
export function Logo() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const logo = ref.current;
    if (!logo) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !matchMedia("(pointer: fine)").matches) return;
    const tilt = (event: PointerEvent) => {
      const box = logo.getBoundingClientRect();
      const x = (event.clientX - (box.left + box.width / 2)) / innerWidth;
      const y = (event.clientY - (box.top + box.height / 2)) / innerHeight;
      logo.style.setProperty("--tilt-x", `${-y * 16}deg`);
      logo.style.setProperty("--tilt-y", `${x * 16}deg`);
    };
    const settle = () => {
      logo.style.removeProperty("--tilt-x");
      logo.style.removeProperty("--tilt-y");
    };
    addEventListener("pointermove", tilt);
    document.addEventListener("pointerleave", settle);
    return () => {
      removeEventListener("pointermove", tilt);
      document.removeEventListener("pointerleave", settle);
    };
  }, []);

  return (
    <div ref={ref} className={styles.logo} data-logo>
      <img className={styles.onLight} src={logoDark.src} alt="Aro" />
      <img className={styles.onDark} src={logoLight.src} alt="" aria-hidden />
    </div>
  );
}
