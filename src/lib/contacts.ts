// Adding someone to the Resend contact list — the marketing list the broadcast
// path in marketing.ts sends to.
//
// Nothing called this before, which means nothing was ever populating the list:
// /api/contact only ever POSTed /emails. Form submissions notified us and
// vanished.
//
// Consent is the whole design here. Submitting a contact form is consent to be
// *replied to*, not consent to be marketed at — and our privacy policy invokes
// the GDPR explicitly, which requires consent to be a specific, positive act.
// So this is only ever called behind an unticked opt-in box.
//
// Uses the contacts-scoped key for the same reason unsubscribe.ts does: writing
// to the contact list is not something the send-only key on a public endpoint
// should be able to do.
const RESEND_API_KEY =
  process.env.RESEND_CONTACTS_API_KEY || process.env.RESEND_API_KEY;

const normalize = (email: string) => email.trim().toLowerCase();

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed" };

/**
 * Add (or re-activate) a contact, marked as subscribed.
 *
 * Deliberately non-throwing and called *after* the notification email has been
 * sent. Failing to record a marketing opt-in must never cost us the message
 * itself — the person is trying to reach a human, and that has to work even if
 * Resend's contacts API is having a bad day.
 */
export async function subscribeContact(input: {
  email: string;
  firstName?: string;
  lastName?: string;
}): Promise<SubscribeResult> {
  if (!RESEND_API_KEY) return { ok: false, reason: "not_configured" };

  const res = await fetch("https://api.resend.com/contacts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: normalize(input.email),
      firstName: input.firstName,
      lastName: input.lastName,
      unsubscribed: false,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Resend subscribe error:", res.status, detail);
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}
