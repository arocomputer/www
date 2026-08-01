import { createHmac, timingSafeEqual } from "crypto";

// Custom, branded unsubscribe flow (Resend's hosted page is replaced by
// /unsubscribe). Links carry an HMAC-signed token so an address can't be forged
// or enumerated — you can only unsubscribe an email someone was actually sent.
//
// Required env when sending marketing/broadcast email (see .env.example):
//   UNSUBSCRIBE_SECRET        — random secret that signs the tokens
//   RESEND_CONTACTS_API_KEY   — needs contacts write; falls back to RESEND_API_KEY
// Optional: NEXT_PUBLIC_SITE_URL (defaults to the production origin).
//
// Two keys on purpose. This module mutates the contact list, which the send-only
// key the contact form uses cannot do — and shouldn't, since that key sits on a
// public POST endpoint. Splitting them means a leak of the busy one can send mail
// but cannot read, edit or delete the list. The fallback keeps a single-key setup
// working; scoping is a dashboard change, not a code change.
//
// Contacts are global in Resend (the audience-scoped model was deprecated in the
// 2025 migration), so unsubscribe hits PATCH /contacts/{email} — no audience id.

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.xyz").replace(/\/+$/, "");
const SECRET = process.env.UNSUBSCRIBE_SECRET;
const RESEND_API_KEY =
  process.env.RESEND_CONTACTS_API_KEY || process.env.RESEND_API_KEY;

const normalize = (email: string) => email.trim().toLowerCase();

function sign(payload: string): string {
  if (!SECRET) throw new Error("UNSUBSCRIBE_SECRET is not set");
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function safeEqual(givenRaw: string, expectedRaw: string) {
  const given = Buffer.from(givenRaw);
  const expected = Buffer.from(expectedRaw);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Mint a tamper-proof unsubscribe token for an email address. */
export function signUnsubToken(email: string): string {
  const payload = normalize(email);
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

/** Mint a short-lived-looking receipt for the GET success screen after POST.
 * It is bound to the signed unsubscribe token so `?state=done` cannot be
 * spoofed by editing the URL before a successful server-side unsubscribe. */
export function signUnsubReceipt(token: string): string {
  return sign(`unsubscribe:done:${token}`);
}

export function verifyUnsubReceipt(
  token: string | null | undefined,
  receipt: string | null | undefined,
): boolean {
  if (!token || !receipt || !SECRET) return false;
  try {
    return safeEqual(receipt, signUnsubReceipt(token));
  } catch {
    return false;
  }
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
  if (!safeEqual(token.slice(dot + 1), expected)) return null;
  return email;
}

export type UnsubResult = { ok: true } | { ok: false; reason: "not_configured" | "failed" };

/** Set the contact to unsubscribed globally in Resend (team-wide opt-out). */
export async function unsubscribeEmail(email: string): Promise<UnsubResult> {
  if (!RESEND_API_KEY) return { ok: false, reason: "not_configured" };
  const res = await fetch(
    `https://api.resend.com/contacts/${encodeURIComponent(normalize(email))}`,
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
