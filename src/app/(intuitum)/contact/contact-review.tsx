"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import { BackIcon } from "@/app/(intuitum)/_components/back-icon";
import {
  NOTE_LIMITS,
  validateNote,
  type ContactNote,
} from "@/lib/contact/note";
import { SendIcon } from "./send-icon";

type ContactReviewProps = {
  note: ContactNote;
  setNote: Dispatch<SetStateAction<ContactNote>>;
  startOver: () => void;
  prompt: string;
  formToken: RefObject<string | null>;
  refreshToken: () => Promise<void>;
};

/** An editable email sheet. Only its send button delivers the note or records consent. */
export function ContactReview({
  note,
  setNote,
  startOver,
  prompt,
  formToken,
  refreshToken,
}: ContactReviewProps) {
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");
  const [subscribe, setSubscribe] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLFormElement>(null);
  const returnRef = useRef<HTMLButtonElement>(null);
  const sending = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    if (!open || !dialog || !sheet) return;
    dialog.showModal();
    dialog.focus({ preventScroll: true });
    const distance = Math.max(
      40,
      (returnRef.current?.getBoundingClientRect().bottom ?? innerHeight) -
        sheet.getBoundingClientRect().bottom +
        40,
    );
    const animation = sheet.animate(
      [
        {
          opacity: 0,
          transform: `translateY(${distance}px) scale(.94)`,
          transformOrigin: "bottom center",
        },
        {
          opacity: 1,
          transform: "translateY(0) scale(1)",
          transformOrigin: "bottom center",
        },
      ],
      {
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 380,
        easing: "cubic-bezier(.16,1,.3,1)",
      },
    );
    return () => {
      animation.cancel();
      dialog.close();
    };
  }, [open]);

  useEffect(() => {
    if (!open) returnRef.current?.focus({ preventScroll: true });
  }, [open, status]);

  /** Keep the draft and return keyboard focus when dismissing the sheet. */
  function closeReview() {
    if (sending.current) return;
    setOpen(false);
  }

  /** Edits stay local, including after a failed send. */
  function editNote(field: keyof ContactNote, value: string) {
    setNote((previous) => ({ ...previous, [field]: value }));
    setError("");
  }

  /** Retain the honeypot, timing-token retry, explicit opt-in, and duplicate-click guard. */
  async function sendNote() {
    if (sending.current || status === "sent") return;
    const validation = validateNote(note);
    if (validation) {
      setError(validation);
      sheetRef.current?.reportValidity();
      return;
    }
    sending.current = true;
    setStatus("sending");
    setError("");
    let sound: AudioContext | null = null;
    try {
      sound = new AudioContext();
      void sound.resume().catch(() => {});
    } catch {
      /* Audio is optional. */
    }
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...note,
          subscribe,
          company_website: sheetRef.current
            ? new FormData(sheetRef.current).get("company_website")
            : "",
          form_token: formToken.current,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        if (data?.retryToken) await refreshToken();
        throw new Error(data?.error || "That didn't send. Please try again.");
      }
    } catch (cause) {
      setError(
        cause instanceof Error && cause.name === "Error"
          ? cause.message
          : "Couldn't confirm delivery. Your note is still here.",
      );
      void sound?.close().catch(() => {});
      setStatus("idle");
      sending.current = false;
      return;
    }
    playSendSound(sound);
    setLeaving(true);
    try {
      await sheetRef.current?.animate(
        [
          { opacity: 1, transform: "translateY(0) scale(1)" },
          {
            opacity: 0,
            transform: `translateY(-${innerHeight + 100}px) scale(.96)`,
          },
        ],
        {
          duration: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? 0
            : 440,
          easing: "cubic-bezier(.6,0,.85,.35)",
          fill: "forwards",
        },
      ).finished;
    } catch {
      /* A cancelled animation does not undo a confirmed send. */
    }
    setStatus("sent");
    setOpen(false);
    sending.current = false;
  }

  return (
    <>
      <div className="contact-draft-return">
        {status === "sent" ? (
          <>
            <p role="status">sent! thanks for writing :)</p>
            <button
              ref={returnRef}
              type="button"
              onClick={startOver}
              className="min-h-11 text-ink-muted"
            >
              start over
            </button>
          </>
        ) : (
          <button
            ref={returnRef}
            type="button"
            onClick={() => setOpen(true)}
            className="contact-review-return"
          >
            review your note{" "}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="m6 4 4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>
      <dialog
        ref={dialogRef}
        className="contact-review-modal"
        tabIndex={-1}
        aria-labelledby="contact-review-title"
        data-leaving={leaving}
        onCancel={(event) => {
          event.preventDefault();
          closeReview();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeReview();
        }}
      >
        <div className="contact-review-frame">
          <h2 id="contact-review-title" className="sr-only">
            Review your note
          </h2>
          <header className="contact-review-heading">
            <p className="chat-bubble">{prompt}</p>
            <button
              type="button"
              onClick={closeReview}
              disabled={status === "sending"}
              aria-label="Back to conversation"
              className="flex size-8 shrink-0 items-center justify-center text-ink-muted"
            >
              <BackIcon />
            </button>
          </header>
          <form
            ref={sheetRef}
            className="contact-review-sheet"
            onSubmit={(event) => event.preventDefault()}
            aria-busy={status === "sending"}
          >
            <div className="contact-review-scroll" inert={status === "sending"}>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="company_website">Company website</label>
                <input
                  id="company_website"
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <div className="contact-letter-address">
                <span>To</span>
                <span>
                  Intuitum{" "}
                  <a href="mailto:hi@intuitum.sh" className="text-ink-faint">
                    · hi@intuitum.sh
                  </a>
                </span>
              </div>
              <div className="contact-letter-address contact-sender-address">
                <span>From</span>
                <div className="contact-review-sender">
                  <label>
                    <span>Name</span>
                    <input
                      aria-label="Your name for this email"
                      name="name"
                      placeholder="name here"
                      autoComplete="name"
                      required
                      maxLength={NOTE_LIMITS.name}
                      value={note.name}
                      onChange={(event) => editNote("name", event.target.value)}
                    />
                  </label>
                  <label>
                    <span>Email</span>
                    <input
                      aria-label="Your reply email"
                      name="email"
                      type="email"
                      inputMode="email"
                      placeholder="email here"
                      autoComplete="email"
                      required
                      maxLength={NOTE_LIMITS.email}
                      value={note.email}
                      onChange={(event) =>
                        editNote("email", event.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
              <label className="contact-subject">
                <span>Subject</span>
                <input
                  name="subject"
                  placeholder="you know what goes here"
                  maxLength={NOTE_LIMITS.subject}
                  value={note.subject}
                  onChange={(event) => editNote("subject", event.target.value)}
                />
              </label>
              <textarea
                className="contact-letter-body"
                aria-label="Email message"
                name="comments"
                placeholder="go ahead, rant"
                required
                spellCheck
                maxLength={NOTE_LIMITS.comments}
                value={note.comments}
                onChange={(event) => editNote("comments", event.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="px-6 pb-3 text-xs text-ink-muted">
                {error}
              </p>
            )}
            <div className="contact-review-actions">
              <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-ink-muted has-[:disabled]:opacity-50">
                <span className="relative flex size-4 shrink-0 items-center justify-center">
                  <input
                    name="subscribe"
                    type="checkbox"
                    checked={subscribe}
                    disabled={status === "sending"}
                    onChange={(event) => setSubscribe(event.target.checked)}
                    className="peer size-4 appearance-none rounded-full border border-rule-strong bg-transparent checked:border-ink checked:bg-ink forced-colors:appearance-auto"
                  />
                  <svg
                    className="pointer-events-none absolute size-2.5 text-on-ink opacity-0 peer-checked:opacity-100 forced-colors:hidden"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m2.5 6 2.25 2.25L9.5 3.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className="min-w-0">
                  <span className="block text-xs leading-4">
                    email me Intuitum updates
                  </span>
                  <span className="block text-[11px] leading-4 text-ink-faint">
                    monthly at most. unsubscribe anytime.
                  </span>
                </span>
              </label>
              {status === "sending" && (
                <span role="status" className="sr-only">
                  sending…
                </span>
              )}
              <button
                type="button"
                onClick={() => void sendNote()}
                aria-label="Send note"
                disabled={status === "sending" || !!validateNote(note)}
                className="chat-send"
              >
                <SendIcon />
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}

/** A short synthesized whoosh plays only after the server confirms delivery. */
function playSendSound(context: AudioContext | null) {
  if (!context) return;
  try {
    const buffer = context.createBuffer(
      1,
      context.sampleRate * 0.32,
      context.sampleRate,
    );
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++)
      samples[index] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.7;
    filter.frequency.setValueAtTime(450, context.currentTime);
    filter.frequency.exponentialRampToValueAtTime(
      3400,
      context.currentTime + 0.3,
    );
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, context.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.32);
    source.connect(filter).connect(gain).connect(context.destination);
    source.onended = () => {
      void context.close().catch(() => {});
    };
    source.start();
  } catch {
    void context.close().catch(() => {});
  }
}
