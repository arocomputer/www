"use client";

import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/lib/ui";

type Status = "idle" | "submitting" | "success" | "error";

// Client-side mirrors of the API route's server-enforced caps.
const MAX_FIELD = 200;
const MAX_COMMENTS = 5_000;

const fieldClass =
  "mt-2 w-full rounded-[var(--radius)] border border-rule bg-paper-sunken px-3.5 py-3 font-sans text-[0.9375rem] text-ink caret-accent transition-colors duration-150 placeholder:text-ink-faint focus:border-rule-strong focus:bg-paper-raised focus:outline-none focus:ring-2 focus:ring-accent/20";

const labelClass = "font-sans text-[0.9375rem] font-medium text-ink";

function Label({ htmlFor, children, required }: { htmlFor: string; children: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className={labelClass}>
      {children}
      {required && (
        <span className="text-accent" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string>("");
  // Timing token, fetched on mount. The page is statically prerendered, so it
  // can't be embedded at render time — it would carry the build timestamp.
  // A ref, not state: it must not re-render the form when it arrives.
  const formToken = useRef<string | null>(null);

  async function refreshToken() {
    try {
      const res = await fetch("/api/form-token", { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      formToken.current = data?.token ?? null;
    } catch {
      formToken.current = null;
    }
  }

  useEffect(() => {
    void refreshToken();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setStatus("submitting");
    setError("");

    const form = e.currentTarget;
    const payload = {
      ...Object.fromEntries(new FormData(form).entries()),
      form_token: formToken.current,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        // The timing token was missing, stale, or too fresh. Mint a new one so
        // the next attempt succeeds — a visitor whose token fetch failed on
        // mount would otherwise be stuck retrying the same rejection forever.
        if (data.retryToken) await refreshToken();
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      form.reset();
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="mt-12 max-w-[42rem] border-t border-rule pt-8">
        <h2 className="t-h2">Thanks — your note is on its way.</h2>
        <p className="t-body mt-3 text-ink-muted">
          We read every message and will get back to you at the email you gave.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-12 max-w-[42rem]" noValidate>
      <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
        <div>
          <Label htmlFor="firstName" required>
            First name
          </Label>
          <input id="firstName" name="firstName" type="text" required maxLength={MAX_FIELD} autoComplete="given-name" className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="lastName" required>
            Last name
          </Label>
          <input id="lastName" name="lastName" type="text" required maxLength={MAX_FIELD} autoComplete="family-name" className={fieldClass} />
        </div>
      </div>

      <div className="mt-7">
        <Label htmlFor="jobTitle" required>
          Job title
        </Label>
        <input id="jobTitle" name="jobTitle" type="text" required maxLength={MAX_FIELD} autoComplete="organization-title" className={fieldClass} />
      </div>

      <div className="mt-7">
        <Label htmlFor="email" required>
          Work email
        </Label>
        <input id="email" name="email" type="email" required maxLength={MAX_FIELD} autoComplete="email" className={fieldClass} />
      </div>

      <div className="mt-7">
        <Label htmlFor="company" required>
          Company
        </Label>
        <input id="company" name="company" type="text" required maxLength={MAX_FIELD} autoComplete="organization" className={fieldClass} />
      </div>

      <div className="mt-7">
        <Label htmlFor="comments">Comments</Label>
        <textarea id="comments" name="comments" rows={5} maxLength={MAX_COMMENTS} className={`${fieldClass} resize-y`} />
      </div>

      {/* Honeypot — hidden from users, catches naive bots. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website">Company website</label>
        <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Marketing opt-in. Unchecked by default and never pre-ticked: under the
          GDPR — which our privacy policy explicitly invokes — consent must be a
          positive act, and a pre-ticked box is expressly not consent. Sending
          the form is consent to be *replied to*, not to be marketed at, so this
          is the only thing that puts anyone on the list.
          appearance-none + explicit border: native checkboxes don't draw a
          connected square when you only set Tailwind border utilities. */}
      {/* select-none: clicking the label toggles the box without painting a
          text-selection flash across the copy. */}
      <div className="mt-8 flex select-none items-start gap-2.5 font-serif text-[0.9375rem] leading-[1.5]">
        <input
          id="subscribe"
          name="subscribe"
          type="checkbox"
          value="yes"
          className="mt-[0.3em] size-[0.875em] shrink-0 appearance-none rounded-[1px] border border-ink-muted bg-paper checked:border-accent checked:bg-accent checked:bg-[length:0.65em_0.65em] checked:bg-center checked:bg-no-repeat checked:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 12 12%22%3E%3Cpath fill=%22none%22 stroke=%22%23fafafa%22 stroke-width=%222%22 stroke-linecap=%22square%22 d=%22M2.5 6.2l2.2 2.3 4.8-5%22/%3E%3C/svg%3E')] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
        />
        <label htmlFor="subscribe" className="text-ink-muted">
          Send me occasional updates from Intuitum — research, products, and
          what we&rsquo;re building. No more than monthly; unsubscribe anytime.
        </label>
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
        {/* Always mounted: a live region that appears together with its content
            is often not announced — the region must exist before the message. */}
        <span className="t-meta text-accent" aria-live="polite">
          {status === "error" ? error : ""}
        </span>
        <button
          type="submit"
          disabled={status === "submitting"}
          className={buttonClass}
        >
          {status === "submitting" ? "Submitting…" : "Submit"}
        </button>
      </div>
    </form>
  );
}
