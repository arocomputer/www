"use client";

import { useEffect, useRef, useState } from "react";
import { Checkmark } from "@/components/icons/checkmark";
import { Clipboard } from "@/components/icons/clipboard";
import styles from "./copyable.module.css";

const COPIED_MS = 1600;
const EDGE = 16;

/**
 * A word in running text that copies a command: "Homebrew" copies Ask's brew
 * command. It wears the site's squiggle underline; hovered or focused, a
 * small card rises out of it showing the command and a clipboard. Clicking
 * the word or the card copies it, turning the clipboard into a checkmark that
 * draws itself in, as the install block does. The card lingers a moment after
 * the pointer leaves, so it can be reached on a slant. It's nudged sideways to
 * stay on screen. On touch screens a tap copies and the card shows until the
 * checkmark is done.
 */
export function Copyable({
  command,
  children,
}: {
  command: string;
  children: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const card = useRef<HTMLSpanElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Shifts the card back inside the screen if centring it on the word would cut it off. */
  function place() {
    const el = card.current;
    if (!el) return;
    el.style.setProperty("--shift", "0px");
    const box = el.getBoundingClientRect();
    const shift =
      Math.max(0, EDGE - box.left) -
      Math.max(0, box.right - (innerWidth - EDGE));
    el.style.setProperty("--shift", `${shift}px`);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      return; // No clipboard: the card still shows the command to select.
    }
    place();
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <span
      className={styles.copyable}
      data-copied={copied || undefined}
      onPointerEnter={place}
    >
      <button
        type="button"
        className={`underline ${styles.word}`}
        onClick={copy}
        onFocus={place}
        aria-label={`${children}: copy ${command}`}
      >
        {children}
      </button>
      {/* Clicking the card copies too; the word's button is what keyboards and screen readers use. */}
      <span
        ref={card}
        className={styles.card}
        aria-hidden="true"
        onClick={copy}
      >
        <code>{command}</code>
        <span className={styles.icon}>
          <Clipboard className={styles.clipboard} />
          <Checkmark className={styles.checkmark} />
        </span>
      </span>
      <span className={styles.status} role="status">
        {copied ? "Copied" : ""}
      </span>
    </span>
  );
}
