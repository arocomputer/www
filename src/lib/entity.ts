// The legal entity behind the site — one constant, because it appears in text
// that is a binding claim rather than branding.
//
// Intuitum, Inc. is NOT yet incorporated. The legal pages previously named it as
// the contracting party, the GDPR processor, and the copyright holder — none of
// which an entity that does not exist can be. This drops the corporate suffix
// until there is a corporation to refer to.
//
// ─── TO SWITCH AFTER FILING ────────────────────────────────────────────────
// Change LEGAL_ENTITY to "Intuitum, Inc." below. That is the whole change; the
// terms, privacy policy, DPA and footer all read from here.
//
// Then re-check the things that are NOT covered by this constant:
//   • public/.well-known/security.txt and /report-vulnerability (contact email)
//   • MARKETING_POSTAL_ADDRESS in Vercel — CAN-SPAM requires the *sender's*
//     address, so it must match whoever is actually sending
//   • the USPS Form 1583 on the virtual mailbox, which names who may receive
//     mail there
//   • counsel review of the legal pages, which is a separate open item
// ───────────────────────────────────────────────────────────────────────────

/** Name used wherever the operator is identified as a legal party. */
export const LEGAL_ENTITY = "Intuitum";

/**
 * False until the incorporation is filed. Read this rather than testing the
 * string, so any future copy that must vary by corporate status has one flag to
 * branch on instead of a substring check.
 */
export const IS_INCORPORATED = false;
