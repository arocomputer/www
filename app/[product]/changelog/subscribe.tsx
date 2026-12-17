"use client";
import { useEffect, useRef, useState } from "react";
import { GitHub } from "@/app/assets/icons/github";
import { Chevron } from "@/app/assets/icons/chevron";
import { CopyIcon } from "@/app/ask/components/copy";
import styles from "./subscribe.module.css";

/** A dropdown on desktop and a modal sheet on phones, with the same two destinations. */
export function Subscribe({
  name,
  feed,
  github,
}: {
  name: string;
  feed: string;
  github: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const fallback = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const menu = dialog.current!;
    const mobile = matchMedia("(max-width:640px)");
    const close = () => menu.close();
    const outside = (event: Event) => {
      if (
        menu.open &&
        !mobile.matches &&
        !menu.contains(event.target as Node) &&
        !trigger.current?.contains(event.target as Node)
      )
        close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.open) {
        event.preventDefault();
        close();
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    mobile.addEventListener("change", close);
    return () => {
      clearTimeout(timer.current);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      mobile.removeEventListener("change", close);
    };
  }, []);

  function toggle() {
    const menu = dialog.current!;
    if (menu.open) return menu.close();
    if (matchMedia("(max-width:640px)").matches) menu.showModal();
    else menu.show();
    setOpen(true);
  }

  /** Browsers can refuse clipboard access even on a secure origin. */
  async function copy() {
    clearTimeout(timer.current);
    fallback.current!.hidden = true;
    try {
      await navigator.clipboard.writeText(feed);
      if (!dialog.current?.open) return;
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      if (!fallback.current || !dialog.current?.open) return;
      fallback.current.hidden = false;
      fallback.current.select();
    }
  }

  return (
    <div className={styles.subscribe}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls="channels"
      >
        Subscribe
        <Chevron />
      </button>
      <dialog
        id="channels"
        ref={dialog}
        aria-label={`Subscribe to ${name} releases`}
        onClick={(e) => {
          if (
            e.target === e.currentTarget &&
            e.clientY < e.currentTarget.getBoundingClientRect().top
          )
            e.currentTarget.close();
        }}
        onClose={() => {
          clearTimeout(timer.current);
          setOpen(false);
          setCopied(false);
          if (fallback.current) fallback.current.hidden = true;
        }}
      >
        <div className={styles.head}>
          Subscribe to {name}
          <button type="button" aria-label="Close" onClick={toggle}>
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </button>
        </div>
        <div className={styles.feed}>
          <a
            href={new URL(feed).pathname}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${name} RSS feed in a new tab`}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <circle cx="3.5" cy="12.5" r=".8" fill="currentColor" />
              <path d="M2.8 7.5a5.7 5.7 0 0 1 5.7 5.7M2.8 2.7a10.5 10.5 0 0 1 10.5 10.5" />
            </svg>
            RSS feed
          </a>
          <button
            className={styles.copy}
            type="button"
            aria-label="Copy feed URL"
            title="Copy feed URL"
            onClick={copy}
          >
            <CopyIcon copied={copied} />
          </button>
        </div>
        <span className={styles.feedback} role="status">
          {copied && "Feed URL copied"}
        </span>
        <input
          ref={fallback}
          hidden
          className={styles.fallback}
          aria-label="RSS feed URL"
          readOnly
          value={feed}
        />
        <a
          className={styles.watch}
          href={github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Watch ${name} releases on GitHub (opens in a new tab)`}
        >
          <GitHub />
          Watch on GitHub
          <svg className={styles.external} viewBox="0 0 16 16" aria-hidden>
            <path d="M4 12 12 4M5 4h7v7" />
          </svg>
        </a>
      </dialog>
    </div>
  );
}
