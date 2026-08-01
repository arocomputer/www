import { unsubscribeHeaders, unsubscribeUrl } from "./unsubscribe";

// Sending path for marketing / broadcast email.
//
// Deliberately NOT Resend's Broadcasts API. Our unsubscribe links carry a
// per-recipient HMAC token, and a broadcast sends one identical payload to a
// whole segment — there is nowhere to put a per-recipient List-Unsubscribe
// header. So this sends per recipient through the same /emails endpoint the
// contact form uses. That costs one API call each, which is the right trade at
// our list size and is what the signed-token design requires.
//
// Everything a bulk send is legally and technically required to carry is
// enforced here rather than left to whoever writes the campaign:
//
//   • RFC 8058 one-click headers, so Gmail and Apple Mail render a native
//     Unsubscribe button. Part of the Gmail/Yahoo bulk-sender rules, alongside
//     the DMARC record on intuitum.xyz.
//   • A visible unsubscribe link in the body. CAN-SPAM requires a clear opt-out;
//     the header alone does not satisfy it, and not every client shows one.
//
// The visible link is enforced by refusing to send without the placeholder,
// because "remember to include the unsubscribe link" is exactly the kind of
// instruction that gets forgotten once and then sits in someone's inbox.

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM = process.env.MARKETING_FROM || process.env.CONTACT_FROM;

// Where replies land. Worth setting even when FROM is a send-only identity like
// noreply@: a reply is a positive engagement signal to Gmail and friends, and a
// bounced "please remove me" is a compliance problem in spirit even when the
// one-click header technically satisfies the letter. Unset is allowed — Resend
// simply omits the header — so this is a no-op until it's configured.
const REPLY_TO = process.env.MARKETING_REPLY_TO;

/** Replaced with the recipient's signed unsubscribe URL. Required in the body. */
export const UNSUBSCRIBE_PLACEHOLDER = "{{unsubscribe_url}}";

export type MarketingEmail = {
  to: string;
  subject: string;
  /** At least one of html/text. Each must contain UNSUBSCRIBE_PLACEHOLDER. */
  html?: string;
  text?: string;
};

export type SendResult =
  | { ok: true; id: string | null }
  | { ok: false; reason: "not_configured" | "missing_unsubscribe" | "failed"; detail?: string };

function inject(body: string | undefined, url: string) {
  if (body === undefined) return undefined;
  return body.split(UNSUBSCRIBE_PLACEHOLDER).join(url);
}

/**
 * Send one marketing email. Returns a result rather than throwing, so a caller
 * looping a list can record per-recipient outcomes and carry on.
 */
export async function sendMarketingEmail(email: MarketingEmail): Promise<SendResult> {
  if (!RESEND_API_KEY || !FROM) {
    console.error(
      `Marketing send: ${!RESEND_API_KEY ? "RESEND_API_KEY" : "MARKETING_FROM/CONTACT_FROM"} is not set.`,
    );
    return { ok: false, reason: "not_configured" };
  }

  const bodies = [email.html, email.text].filter((b): b is string => typeof b === "string");
  if (bodies.length === 0) {
    return { ok: false, reason: "missing_unsubscribe", detail: "no html or text body" };
  }
  // Fail closed: every provided body must carry the visible opt-out.
  if (!bodies.every((b) => b.includes(UNSUBSCRIBE_PLACEHOLDER))) {
    console.error(
      `Marketing send refused: every body must contain ${UNSUBSCRIBE_PLACEHOLDER}.`,
    );
    return { ok: false, reason: "missing_unsubscribe" };
  }

  // Throws if UNSUBSCRIBE_SECRET is unset — an unsigned link would 404 the
  // recipient, so refusing to send is better than sending a dead opt-out.
  let url: string;
  let headers: Record<string, string>;
  try {
    url = unsubscribeUrl(email.to);
    headers = unsubscribeHeaders(email.to);
  } catch (err) {
    console.error("Marketing send: cannot sign unsubscribe token:", err);
    return { ok: false, reason: "not_configured" };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      ...(REPLY_TO ? { reply_to: REPLY_TO } : {}),
      to: [email.to],
      subject: email.subject,
      html: inject(email.html, url),
      text: inject(email.text, url),
      headers,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Resend marketing send error:", res.status, detail);
    return { ok: false, reason: "failed", detail };
  }

  const body = (await res.json().catch(() => null)) as { id?: string } | null;
  return { ok: true, id: body?.id ?? null };
}
