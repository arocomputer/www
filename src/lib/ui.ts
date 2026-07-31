// Class recipes shared across pages — kept here (not globals.css) because they
// compose Tailwind utilities. One definition each, so the legal pages, the
// unsubscribe flow, and the contact form can't drift apart.

/** Prose paragraph — the legal/preferences body style. */
export const bodyText = "font-serif text-[0.9375rem] leading-[1.6] text-ink";

/** Inline text link inside prose. */
export const inlineLink =
  "underline decoration-rule-strong underline-offset-4 transition-colors duration-150 hover:text-accent hover:decoration-accent";

/** Primary action button (contact submit, unsubscribe confirm). */
export const buttonClass =
  "inline-flex items-center justify-center rounded-[var(--radius)] bg-ink px-6 py-3 font-sans text-[0.9375rem] font-medium text-paper transition-colors duration-150 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-50";
