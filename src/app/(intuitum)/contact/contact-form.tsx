"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  EMPTY_NOTE,
  NOTE_LIMITS,
  validateNote,
  type ContactNote,
} from "@/lib/contact/note";

/** Direct note composition with explicit consent and server-confirmed submission. */
export function ContactForm() {
  const [note, setNote] = useState(EMPTY_NOTE);
  const [subscribe, setSubscribe] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const formToken = useRef<string | null>(null);
  const sending = useRef(false);

  /** Refresh the abuse-prevention token without discarding the visitor's draft. */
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

  /** Keep edits local until the visitor explicitly submits the form. */
  function edit(field: keyof ContactNote, value: string) {
    setNote((previous) => ({ ...previous, [field]: value }));
    setError("");
  }

  /** Send once, retain failed drafts, and show success only after provider acceptance. */
  async function sendNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || status === "sent") return;
    const validation = validateNote(note);
    if (validation) {
      setError(validation);
      return;
    }
    const honeypot = new FormData(event.currentTarget).get("company_website");
    sending.current = true;
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...note,
          subscribe,
          company_website: honeypot ?? "",
          form_token: formToken.current,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok !== true) {
        if (data?.retryToken) await refreshToken();
        throw new Error(
          data?.error || "Your message could not be sent. Please try again.",
        );
      }
      setStatus("sent");
    } catch (cause) {
      setError(
        cause instanceof Error && cause.name === "Error"
          ? cause.message
          : "We could not confirm your message was sent. Your draft is still here.",
      );
      setStatus("idle");
    } finally {
      sending.current = false;
    }
  }

  return (
    <div className="plain-contact">
      <p role="status">
        {status === "sent"
          ? "Message sent. Thank you for writing."
          : status === "sending"
            ? "Sending…"
            : ""}
      </p>
      {status === "sent" ? (
        <button
          type="button"
          className="contact-text-button"
          onClick={() => {
            setNote(EMPTY_NOTE);
            setSubscribe(false);
            setError("");
            setStatus("idle");
            void refreshToken();
          }}
        >
          Write another message
        </button>
      ) : (
        <form onSubmit={sendNote} aria-busy={status === "sending"}>
          <fieldset disabled={status === "sending"}>
            <legend className="sr-only">Your message to Intuitum</legend>
            <div hidden aria-hidden="true">
              <label htmlFor="company_website">Company website</label>
              <input
                id="company_website"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <label htmlFor="contact-name">Name</label>
            <input
              id="contact-name"
              name="name"
              autoComplete="name"
              required
              maxLength={NOTE_LIMITS.name}
              value={note.name}
              onChange={(event) => edit("name", event.target.value)}
            />
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={NOTE_LIMITS.email}
              value={note.email}
              onChange={(event) => edit("email", event.target.value)}
            />
            <label htmlFor="contact-subject">
              Subject <span>(optional)</span>
            </label>
            <input
              id="contact-subject"
              name="subject"
              maxLength={NOTE_LIMITS.subject}
              value={note.subject}
              onChange={(event) => edit("subject", event.target.value)}
            />
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="comments"
              rows={6}
              required
              maxLength={NOTE_LIMITS.comments}
              value={note.comments}
              onChange={(event) => edit("comments", event.target.value)}
            />
            <label className="contact-consent">
              <input
                name="subscribe"
                type="checkbox"
                checked={subscribe}
                onChange={(event) => setSubscribe(event.target.checked)}
              />
              <span>
                Email me Intuitum updates.
                <small>Monthly at most. Unsubscribe anytime.</small>
              </span>
            </label>
            <p className="contact-privacy">
              Your message is handled under our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
            {error && (
              <p role="alert" className="contact-error">
                {error}
              </p>
            )}
            <button type="submit" className="contact-submit">
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
