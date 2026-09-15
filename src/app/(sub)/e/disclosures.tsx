"use client";

import { useEffect } from "react";

/** Click toggles disclosures; dragging selects their labels without also toggling them. */
export function DisclosureInteractions() {
  useEffect(() => {
    let press:
      | { element: Element; x: number; y: number; dragged: boolean }
      | undefined;
    const target = (event: Event) =>
      event.target instanceof Element
        ? event.target.closest(".e-site summary, .e-site button[aria-expanded]")
        : null;
    const down = (event: PointerEvent) => {
      const element = target(event);
      press =
        element && event.button === 0 && event.pointerType === "mouse"
          ? { element, x: event.clientX, y: event.clientY, dragged: false }
          : undefined;
    };
    const move = (event: PointerEvent) => {
      if (
        press &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) > 4
      )
        press.dragged = true;
    };
    const mouseDown = (event: MouseEvent) => {
      if (target(event) && event.detail > 1) event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      const element = target(event);
      if (!element || !press || event.detail === 0 || element !== press.element)
        return;
      const selection = window.getSelection();
      if (press.dragged && selection && !selection.isCollapsed) {
        event.preventDefault();
        event.stopPropagation();
      } else if (
        !press.dragged &&
        selection?.anchorNode &&
        element.contains(selection.anchorNode)
      ) {
        selection.removeAllRanges();
      }
      press = undefined;
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move, true);
    document.addEventListener("mousedown", mouseDown, true);
    document.addEventListener("click", click, true);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("mousedown", mouseDown, true);
      document.removeEventListener("click", click, true);
    };
  }, []);
  return null;
}
