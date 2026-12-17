"use client";

import { useEffect, useRef, useState } from "react";
import { Checkmark } from "@/components/icons/checkmark";
import { Clipboard } from "@/components/icons/clipboard";
import styles from "./install.module.css";

const COPIED_MS = 1600;
const HIDE_MS = 450;

/**
 * A command to copy, on a raised surface as wide as the command needs, so it
 * never scrolls, centred on the column like the page's drawings. Clicking it,
 * or the copy icon that slides out to its right on hover, copies the command
 * exactly as shown; the clipboard then turns into a checkmark that draws
 * itself in. If the pointer has gone, the icon slides away still showing the
 * checkmark and turns back only once hidden. Over the icon, a small
 * tip follows the cursor saying "Click to copy", then "Copied". On screens too
 * narrow for the icon beside the block, it sits in the block's corner and
 * shows only once copied.
 */
export function Install({ command }: { command: string }) {
  // `copied` picks the icon; `out` keeps it out beside the block after a
  // copy. They end apart, so the icon can leave before it changes back.
  const [copied, setCopied] = useState(false);
  const [out, setOut] = useState(false);
  const hovering = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      return; // No clipboard (an insecure page or a denied permission): the text is still there to select.
    }
    setCopied(true);
    setOut(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOut(false);
      // Still hovered, the icon stays out and morphs back in place; otherwise
      // it slides away first.
      if (hovering.current) setCopied(false);
      else timer.current = setTimeout(() => setCopied(false), HIDE_MS);
    }, COPIED_MS);
  }

  // The tip follows the cursor by style alone, so moving never re-renders.
  // It's placed inside the block, measured from the block's corner, because
  // the block is translated to centre it and a fixed tip would measure from it.
  function follow(event: React.PointerEvent) {
    const box = root.current?.getBoundingClientRect();
    if (!box || !tip.current || event.pointerType !== "mouse") return;
    tip.current.style.left = `${event.clientX - box.left}px`;
    tip.current.style.top = `${event.clientY - box.top}px`;
    tip.current.dataset.shown = "";
  }

  function leave() {
    if (tip.current) delete tip.current.dataset.shown;
  }

  return (
    <div
      ref={root}
      className={styles.install}
      data-copied={copied || undefined}
      data-out={out || undefined}
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
    >
      <button
        type="button"
        className={styles.command}
        onClick={copy}
        aria-label={`Copy the install command: ${command}`}
      >
        <code>{command}</code>
      </button>
      {/* A second way to the same click, for the pointer only: the command's own button is the one keyboards and screen readers use. */}
      <button
        type="button"
        className={styles.badge}
        onClick={copy}
        tabIndex={-1}
        aria-hidden="true"
        onPointerMove={follow}
        onPointerLeave={leave}
      >
        <Clipboard className={styles.clipboard} />
        <Checkmark className={styles.checkmark} />
      </button>
      <span ref={tip} className={styles.tip} aria-hidden="true">
        {copied ? "Copied" : "Click to copy"}
      </span>
      <span className={styles.status} role="status">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}
