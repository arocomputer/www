import { createHmac, timingSafeEqual } from "crypto";

// Custom, branded unsubscribe flow (Resend's hosted page is replaced by
// /unsubscribe). Links carry an HMAC-signed token so an address can't be forged
// or enumerated — you can only unsubscribe an email someone was actually sent.
//
// Required env when sending marketing/broadcast email (see .env.example):
//   UNSUBSCRIBE_SECRET  — random secret that signs the tokens
//   RESEND_AUDIENCE_ID  — the Resend audience the contact lives in
//   RESEND_API_KEY      — already set for the contact form
// Optional: NEXT_PUBLIC_SITE_URL (defaults to the production origin).

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.xyz").replace(/\/+$/, "");
const SECRET = process.env.UNSUBSCRIBE_SECRET;
const AUDIENCE_ID = process.env.RESEND_AUDIENCE_ID;
const RESEND_API_KEY = process.env.RESEND_API_KEY;

const normalize = (email: string) => email.trim().toLowerCase();

function sign(payload: string): string {
  if (!SECRET) throw new Error("UNSUBSCRIBE_SECRET is not set");
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

/** Mint a tamper-proof unsubscribe token for an email address. */
export function signUnsubToken(email: string): string {
  const payload = normalize(email);
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

/** The email a token was minted for, or null if it's missing, forged, or the
 *  signing secret isn't configured. Constant-time comparison. */
export function verifyUnsubToken(token: string | null | undefined): string | null {
  if (!token || !SECRET) return null;
  const dot = token.indexOf(".");
  if (dot < 1) return null;
  const email = Buffer.from(token.slice(0, dot), "base64url").toString("utf8");
  let expected: string;
  try {
    expected = sign(email);
  } catch {
    return null;
  }
  const given = Buffer.from(token.slice(dot + 1));
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;
  return email;
}

export type UnsubResult = { ok: true } | { ok: false; reason: "not_configured" | "failed" };

/** Set the contact to unsubscribed in the configured Resend audience. */
export async function unsubscribeEmail(email: string): Promise<UnsubResult> {
  if (!RESEND_API_KEY || !AUDIENCE_ID) return { ok: false, reason: "not_configured" };
  const res = await fetch(
    `https://api.resend.com/audiences/${AUDIENCE_ID}/contacts/${encodeURIComponent(normalize(email))}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ unsubscribed: true }),
    },
  );
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Resend unsubscribe error:", res.status, detail);
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}

/** Link for the "unsubscribe" text in an email body — opens the branded page. */
export function unsubscribeUrl(email: string): string {
  return `${SITE_URL}/unsubscribe?token=${encodeURIComponent(signUnsubToken(email))}`;
}

/** RFC 8058 one-click headers to attach when sending bulk/marketing email, so
 *  Gmail/Apple Mail render a native Unsubscribe button that POSTs to our API. */
export function unsubscribeHeaders(email: string): Record<string, string> {
  const token = encodeURIComponent(signUnsubToken(email));
  return {
    "List-Unsubscribe": `<${SITE_URL}/api/unsubscribe?token=${token}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

/** Mask an address for display: jane.doe@intuitum.xyz -> j••••e@intuitum.xyz */
export function maskEmail(email: string): string {
  const [user, domain] = normalize(email).split("@");
  if (!domain) return email;
  const shown =
    user.length <= 2
      ? user
      : `${user[0]}${"•".repeat(Math.min(user.length - 2, 6))}${user[user.length - 1]}`;
  return `${shown}@${domain}`;
}
