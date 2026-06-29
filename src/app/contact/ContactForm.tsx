"use client";

import { useState } from "react";

const EMAIL = "hi@intuitum.xyz";

// The "Why are you contacting?" options. Whatever is picked becomes the email
// subject — "Intuitum · <reason>" — so it arrives pre-labeled and filterable.
const REASONS = ["General", "Solo", "Careers", "Press", "Partnerships"];

const chipBase =
  "t-nav rounded-[var(--radius)] border px-4 py-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40";

export function ContactForm() {
  const [reason, setReason] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return;
    const subject = encodeURIComponent(`Intuitum · ${reason}`);
    const body = message.trim() ? `&body=${encodeURIComponent(message.trim())}` : "";
    window.location.href = `mailto:${EMAIL}?subject=${subject}${body}`;
  }

  return (
    <form onSubmit={handleSubmit} className="mt-12 max-w-[40rem]">
      <fieldset>
        <legend className="t-row-title">Why are you contacting us?</legend>
        <div
          className="mt-4 flex flex-wrap gap-2.5"
          role="group"
          aria-label="Reason for contacting"
        >
          {REASONS.map((r) => {
            const selected = reason === r;
            return (
              <button
                type="button"
                key={r}
                aria-pressed={selected}
                onClick={() => setReason(r)}
                className={`${chipBase} ${
                  selected
                    ? "border-accent bg-accent text-paper"
                    : "border-rule-strong text-ink-muted hover:border-accent hover:bg-accent hover:text-paper"
                }`}
              >
                {r}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-8">
        <label htmlFor="message" className="t-row-title">
          Message
        </label>
        <textarea
          id="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="A sentence or two about what you need."
          className="mt-3 w-full rounded-[var(--radius)] border border-rule bg-paper-sunken p-4 font-sans text-[0.9375rem] leading-relaxed text-ink caret-accent transition-colors duration-150 placeholder:text-ink-faint focus:border-rule-strong focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={!reason}
          className="t-nav inline-flex items-center gap-1.5 rounded-[var(--radius)] border border-rule-strong bg-paper-sunken px-5 py-2.5 text-ink transition-colors duration-150 enabled:hover:border-accent enabled:hover:bg-accent enabled:hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Send email <span aria-hidden="true">→</span>
        </button>
        {!reason && (
          <span className="t-meta" aria-live="polite">
            Pick a reason to continue
          </span>
        )}
      </div>

      <p className="t-body mt-10 text-[0.9375rem] text-ink-muted">
        Prefer to write directly?{" "}
        <a
          href={`mailto:${EMAIL}`}
          className="border-b border-ink pb-0.5 text-ink transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          {EMAIL}
        </a>
      </p>
    </form>
  );
}
