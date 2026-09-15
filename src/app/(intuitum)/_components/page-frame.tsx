"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { animateHomeEntrance } from "./home-entrance";

// Browser-only effects mark the first painted page, not every return home.
let hasEnteredPage = false;

type PageFrameProps = {
  children: React.ReactNode;
  className?: string;
};

/** Shared main landmark: opening logo on a fresh home load, appear on navigation. */
export function PageFrame({
  children,
  className = "mt-12 min-w-0",
}: PageFrameProps) {
  const mainRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useLayoutEffect(() => {
    const main = mainRef.current;
    const shell = main?.closest<HTMLElement>(".site-shell");
    if (!main || !shell) return;
    const initialHome = pathname === "/" && !hasEnteredPage;
    // Wait for paint so React's development effect replay keeps the same entrance.
    const entryFrame = requestAnimationFrame(() => {
      hasEnteredPage = true;
    });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return () => cancelAnimationFrame(entryFrame);

    const animations = initialHome ? animateHomeEntrance(shell) : [];
    if (!initialHome) {
      const navigation = shell.querySelector(":scope > header nav");
      const content =
        main.querySelector(":scope > .document-flow, :scope > article") ?? main;
      const elements = [
        navigation,
        ...content.children,
        shell.querySelector(":scope > footer"),
      ].filter(
        (element): element is HTMLElement =>
          element instanceof HTMLElement &&
          !element.matches(".sr-only, noscript") &&
          getComputedStyle(element).display !== "none",
      );
      elements.forEach((element, index) => {
        const animation = element.animate(
          [
            {
              opacity: 0,
              filter: "blur(10px)",
              transform: element === navigation ? "none" : "translateY(20px)",
            },
            { opacity: 1, filter: "blur(0px)", transform: "none" },
          ],
          {
            duration: 800,
            delay: Math.max(0, index - 1) * 70,
            easing: "cubic-bezier(.25,.1,.25,1)",
            fill: "backwards",
          },
        );
        animation.id = "page-appear";
        animations.push(animation);
      });
    }

    /** Interaction finishes the entrance immediately, without changing focus styles. */
    const finish = () => animations.forEach((animation) => animation.cancel());
    const onFocus = (event: FocusEvent) => {
      // Next.js focuses the main landmark after navigation. That must not cancel entry.
      if (
        event.target instanceof HTMLElement &&
        event.target.matches(
          "a, button, input, textarea, select, [contenteditable='true']",
        )
      )
        finish();
    };
    window.addEventListener("resize", finish);
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    shell.addEventListener("focusin", onFocus);
    motion.addEventListener("change", finish);
    return () => {
      cancelAnimationFrame(entryFrame);
      finish();
      window.removeEventListener("resize", finish);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
      shell.removeEventListener("focusin", onFocus);
      motion.removeEventListener("change", finish);
    };
  }, [pathname]);

  return (
    <main ref={mainRef} id="main" tabIndex={-1} className={className}>
      {children}
    </main>
  );
}
