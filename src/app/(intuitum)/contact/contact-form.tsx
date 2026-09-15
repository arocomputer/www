"use client";

import { useEffect, useRef, useState } from "react";
import { EMPTY_NOTE, NOTE_LIMITS, suggestSubject } from "@/lib/contact/note";
import { ContactReview } from "./contact-review";
import { SendIcon } from "./send-icon";

type Step = "choice" | "name" | "email" | "comments" | "human" | "review";
type Message = { from: "form" | "visitor"; text: string };

const greeting = [
  "hey, glad you're here :)",
  "let's put together a quick note.",
  "we can do this the fun way, or the boring way :)",
];
const numberWords = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];

/** Two ways to write the same note, with a scripted chat and an editable review. */
export function ContactForm() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(greeting);
  const [step, setStep] = useState<Step>("choice");
  const [reply, setReply] = useState("");
  const [note, setNote] = useState(EMPTY_NOTE);
  const [error, setError] = useState("");
  const [direct, setDirect] = useState(false);
  const formToken = useRef<string | null>(null);
  const challenge = useRef({ left: 0, right: 0 });
  const replyLocked = useRef(true);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const busy = pending.length > 0;

  /** Mint a fresh timing token on page entry, reset, or a recoverable rejection. */
  async function refreshToken() {
    try {
      const response = await fetch("/api/form-token", {
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      const data = response.ok ? await response.json() : null;
      formToken.current = data?.token ?? null;
    } catch {
      formToken.current = null;
    }
  }

  useEffect(() => {
    void refreshToken();
  }, []);

  useEffect(() => {
    if (!pending.length) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => {
        setMessages((previous) => [
          ...previous,
          { from: "form", text: pending[0] },
        ]);
        setPending((previous) => previous.slice(1));
        if (pending.length === 1) replyLocked.current = false;
      },
      reduced ? 0 : 650 + pending[0].length * 8,
    );
    return () => window.clearTimeout(timer);
  }, [pending]);

  useEffect(() => {
    const log = logRef.current;
    log?.scrollTo({
      top: log.scrollHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    if (
      !busy &&
      step !== "choice" &&
      step !== "review" &&
      matchMedia("(min-width: 640px)").matches
    ) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [messages, busy, step]);

  useEffect(() => {
    /** Focus the reply with / without intercepting typing or browser shortcuts. */
    function focusReply(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        busy ||
        step === "review"
      )
        return;
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        (active.matches("input, textarea, select") || active.isContentEditable)
      )
        return;
      if (inputRef.current) {
        event.preventDefault();
        inputRef.current.focus();
      }
    }
    window.addEventListener("keydown", focusReply);
    return () => window.removeEventListener("keydown", focusReply);
  }, [busy, step]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const shell = logRef.current?.closest<HTMLElement>(".site-shell");
    if (!viewport || !shell) return;
    let frame = 0;
    /** Follow the keyboard viewport, not document scroll or pinch zoom. */
    function fitViewport() {
      if (!viewport || !shell || viewport.scale !== 1) return;
      shell.style.setProperty("--contact-height", `${viewport.height}px`);
      shell.style.setProperty("--contact-top", `${viewport.offsetTop}px`);
      shell.toggleAttribute("data-compact", viewport.height < 550);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = document.activeElement;
        if (
          !(
            active instanceof HTMLInputElement ||
            active instanceof HTMLTextAreaElement
          )
        )
          return;
        const scroll = active.closest(".contact-review-scroll");
        if (!scroll || !shell.contains(scroll)) return;
        const field = active.getBoundingClientRect();
        const box = scroll.getBoundingClientRect();
        if (field.height > box.height - 24) return;
        if (field.bottom > box.bottom - 12)
          scroll.scrollTop += field.bottom - box.bottom + 12;
        else if (field.top < box.top + 12)
          scroll.scrollTop -= box.top + 12 - field.top;
      });
    }
    fitViewport();
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    shell.addEventListener("focusin", fitViewport);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
      shell.removeEventListener("focusin", fitViewport);
      shell.style.removeProperty("--contact-height");
      shell.style.removeProperty("--contact-top");
      shell.removeAttribute("data-compact");
    };
  }, []);

  /** Queue the next prompt without sending any answers to the server. */
  function answer(value: string, next: Step, prompt: string) {
    replyLocked.current = true;
    setMessages((previous) => [...previous, { from: "visitor", text: value }]);
    setReply("");
    setError("");
    setStep(next);
    setPending([prompt]);
  }

  /** The arithmetic question is playful UI, not an abuse-prevention boundary. */
  function handleReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (replyLocked.current || busy || step === "choice" || step === "review")
      return;
    const value = reply.trim();
    if (!value) {
      setError("Write something first :)");
      return;
    }
    if (step === "name") {
      setNote((previous) => ({ ...previous, name: value }));
      answer(
        value,
        "email",
        `nice to meet you, ${value}. what's a good email?`,
      );
    } else if (step === "email") {
      const email = value
        .replace(/\s*@\s*/g, "@")
        .replace(/@[^@]+$/, (domain) => domain.toLowerCase());
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        answer(
          value,
          "email",
          "hmm, that doesn't look like an email. try again?",
        );
        return;
      }
      setNote((previous) => ({ ...previous, email }));
      challenge.current = {
        left: 2 + Math.floor(Math.random() * 5),
        right: 2 + Math.floor(Math.random() * 5),
      };
      answer(
        value,
        "comments",
        "got it. so what's on your mind? take all the room you need.",
      );
    } else if (step === "comments") {
      setNote((previous) => ({
        ...previous,
        comments: value,
        subject: suggestSubject(value),
      }));
      answer(
        value,
        "human",
        `last thing, are you human? what's ${challenge.current.left} plus ${challenge.current.right}?`,
      );
    } else {
      const sum = challenge.current.left + challenge.current.right;
      const correct =
        value.toLowerCase() === numberWords[sum] || value === String(sum);
      answer(
        value,
        correct ? "review" : "human",
        correct
          ? "nice, you're human. here's your note. fix anything, then send."
          : `not quite :) what's ${challenge.current.left} plus ${challenge.current.right}?`,
      );
    }
  }

  /** Resetting unmounts the review, including its consent and submission state. */
  function startOver() {
    replyLocked.current = true;
    setMessages([]);
    setPending(greeting);
    setStep("choice");
    setReply("");
    setNote(EMPTY_NOTE);
    setError("");
    setDirect(false);
    void refreshToken();
  }

  const label =
    step === "name"
      ? "Your name"
      : step === "email"
        ? "Your email"
        : step === "comments"
          ? "Your message"
          : "Your answer";
  const placeholder =
    step === "email" ? "you@example.com" : label.toLowerCase();

  return (
    <>
      <div
        ref={logRef}
        className="chat-log"
        role="log"
        aria-label="Contact conversation"
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
      >
        {messages.map((message, index) => (
          <p
            key={index}
            className={`chat-bubble${message.from === "visitor" ? " chat-reply" : ""}`}
          >
            <span className="sr-only">
              {message.from === "visitor"
                ? "You: "
                : "Intuitum's contact form: "}
            </span>
            {message.text}
          </p>
        ))}
        {busy && (
          <div
            className="chat-typing"
            role="status"
            aria-label="Next question is coming"
          >
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <div className="chat-bottom">
        {step === "choice" && !busy && (
          <div
            className="chat-choice"
            role="group"
            aria-label="How would you like to contact Intuitum?"
          >
            <button
              type="button"
              className="chat-choice-fun"
              onClick={() => {
                if (!replyLocked.current)
                  answer(
                    "fun way",
                    "name",
                    "knew you'd pick that :) so what do we call you?",
                  );
              }}
            >
              fun way
            </button>
            <button
              type="button"
              onClick={() => {
                if (replyLocked.current) return;
                replyLocked.current = true;
                setMessages((previous) => [
                  ...previous,
                  { from: "visitor", text: "im boring" },
                ]);
                setDirect(true);
                setStep("review");
              }}
            >
              im boring
            </button>
          </div>
        )}
        {step !== "choice" && step !== "review" && (
          <form
            ref={formRef}
            onSubmit={handleReply}
            noValidate
            className="flex items-end gap-2"
          >
            <label htmlFor="contact-reply" className="sr-only">
              {label}
            </label>
            {step === "comments" ? (
              <textarea
                ref={(node) => {
                  inputRef.current = node;
                }}
                id="contact-reply"
                rows={1}
                maxLength={NOTE_LIMITS.comments}
                placeholder={placeholder}
                value={reply}
                disabled={busy}
                aria-invalid={!!error}
                aria-describedby={error ? "reply-error" : undefined}
                className="chat-input"
                onChange={(event) => {
                  setReply(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    formRef.current?.requestSubmit();
                  }
                }}
              />
            ) : (
              <input
                ref={(node) => {
                  inputRef.current = node;
                }}
                id="contact-reply"
                type="text"
                inputMode={step === "email" ? "email" : "text"}
                autoComplete={
                  step === "name" ? "name" : step === "email" ? "email" : "off"
                }
                spellCheck={false}
                enterKeyHint="send"
                maxLength={step === "human" ? 40 : NOTE_LIMITS.name}
                placeholder={placeholder}
                value={reply}
                disabled={busy}
                aria-invalid={!!error}
                aria-describedby={error ? "reply-error" : undefined}
                className="chat-input"
                onChange={(event) => {
                  setReply(event.target.value);
                  setError("");
                }}
              />
            )}
            <button
              type="submit"
              disabled={busy || !reply.trim()}
              aria-label="Send reply"
              className="chat-send"
            >
              <SendIcon />
            </button>
          </form>
        )}
        {step === "review" && !busy && (
          <ContactReview
            note={note}
            setNote={setNote}
            startOver={startOver}
            formToken={formToken}
            refreshToken={refreshToken}
            prompt={
              direct
                ? "ok, fill this in and send it our way :)"
                : "have a look, fix anything, then send :)"
            }
          />
        )}
        {error && (
          <p
            id="reply-error"
            role="alert"
            className="mt-2 text-xs text-ink-muted"
          >
            {error}
          </p>
        )}
      </div>
      <noscript>
        <p>
          Email{" "}
          <a className="underline" href="mailto:hi@intuitum.sh">
            hi@intuitum.sh
          </a>
          . This form needs JavaScript.
        </p>
      </noscript>
    </>
  );
}
