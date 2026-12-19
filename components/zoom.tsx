"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./zoom.module.css";

/** The room kept round a zoomed thing, in px, and how far it may grow. */
const MARGIN = 24;
const MOST = 3;

/** Where `el` sits untransformed, and how it should turn and grow to fit the screen. */
function measure(el: HTMLElement) {
  const from = getComputedStyle(el).transform;
  el.style.transition = "none";
  el.style.transform = "none";
  const box = el.getBoundingClientRect();
  el.style.transform = from === "none" ? "" : from;
  void el.offsetWidth;
  el.style.transition = "";
  const room = innerWidth < 600 ? MARGIN / 2 : MARGIN;
  const fit = (width: number, height: number) =>
    Math.min(
      MOST,
      (innerWidth - room * 2) / width,
      (innerHeight - room * 2) / height,
    );
  const upright = fit(box.width, box.height);
  const sideways = fit(box.height, box.width);
  const turn = sideways > upright * 1.25;
  return { box, turn, scale: turn ? sideways : upright };
}

/**
 * Zooming into a drawing or an animation: it grows from where it sits to fit
 * the screen as the page fades out behind it, and keeps playing and taking
 * clicks while it's zoomed. On a tall phone screen a wide one turns on its
 * side to grow further, as a video does full screen.
 *
 * Give it the element's ref and spread `props` onto that element: a click
 * or tap on it then zooms in, and another zooms back out. A swipe to scroll
 * is never a tap, so scrolling past it on a phone doesn't zoom it, and nor
 * does selecting text in it. `toggle` and `zoomed` are for a button.
 * Escape, a click on the page around it, scrolling or resizing zoom back
 * out too, and F zooms the one under the pointer in and out. Render
 * `backdrop` anywhere in the same component.
 */
export function useZoom<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  /** What Space does while it's zoomed: play and pause, for an animation. */
  space?: () => void,
) {
  const [zoomed, setZoomed] = useState(false);
  const hovered = useRef(false);
  const [lifted, setLifted] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!zoomed) {
      el.style.transform = "";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        setLifted(false);
      return;
    }
    setLifted(true);
    // An entrance still playing would hold the transform, so the zoom would jump
    // and, with no transition to end, never finish zooming out.
    for (const animation of el.getAnimations())
      if (animation instanceof CSSAnimation) animation.cancel();
    const { box, turn, scale } = measure(el);
    const x = innerWidth / 2 - (box.left + box.width / 2);
    const y = innerHeight / 2 - (box.top + box.height / 2);
    el.style.transform = `translate(${x}px, ${y}px) ${turn ? "rotate(90deg) " : ""}scale(${scale})`;

    const out = () => setZoomed(false);
    addEventListener("scroll", out, { passive: true });
    addEventListener("resize", out);
    return () => {
      removeEventListener("scroll", out);
      removeEventListener("resize", out);
    };
  }, [zoomed, ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el || zoomed) return;
    const landed = (event: TransitionEvent) =>
      event.target === el &&
      event.propertyName === "transform" &&
      setLifted(false);
    el.addEventListener("transitionend", landed);
    return () => el.removeEventListener("transitionend", landed);
  }, [zoomed, ref]);

  const toggle = () => setZoomed((value) => !value);

  // The page takes these keys, not a focused button: a key press on a button
  // clicked with the mouse would show its focus ring.
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      if (event.altKey || event.repeat) return;
      const target = event.target as Element;
      if (target.closest?.("input, textarea, select, [contenteditable]"))
        return;
      let act: (() => void) | undefined;
      if (event.key === "f" || event.key === "F") {
        if (zoomed || hovered.current) act = () => setZoomed(!zoomed);
      } else if (event.key === "Escape" && zoomed) act = () => setZoomed(false);
      else if (event.key === " " && zoomed) act = space;
      if (!act) return;
      event.preventDefault();
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && ref.current?.contains(focused))
        focused.blur();
      act();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [zoomed, space, ref]);

  return {
    zoomed,
    toggle,
    props: {
      className: styles.subject,
      "data-zoomed": lifted || undefined,
      onClick: (event: React.MouseEvent) => {
        if ((event.target as Element).closest("button, a")) return;
        if (!getSelection()?.isCollapsed) return;
        toggle();
      },
      onPointerEnter: () => {
        hovered.current = true;
      },
      onPointerLeave: () => {
        hovered.current = false;
      },
      onMouseDown: (event: React.MouseEvent) =>
        event.detail > 1 && event.preventDefault(),
    },
    backdrop:
      typeof document === "undefined" || !lifted
        ? null
        : createPortal(
            <div
              className={styles.backdrop}
              data-open={zoomed || undefined}
              onClick={() => setZoomed(false)}
              aria-hidden
            />,
            document.body,
          ),
  };
}

/** Something that zooms on a click or tap, with no button: the still drawings. */
export function Zoomable({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const zoom = useZoom(ref);
  return (
    <div ref={ref} {...zoom.props}>
      {children}
      {zoom.backdrop}
    </div>
  );
}
