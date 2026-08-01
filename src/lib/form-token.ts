import { createHmac, timingSafeEqual } from "crypto";

// Proof that a form was actually open for a while before it was submitted.
//
// The honeypot catches bots that fill every field; the firewall rate limit
// catches floods. Neither catches the common middle case: a script that POSTs
// /api/contact directly, once, and moves on. It never renders the page, so it
// has no token — and a token is the one thing it cannot fabricate without the
// signing key.
//
// This is a filter, not a wall. A bot that fetches a token, waits, and then
// submits will pass. That is fine: the point is to make the cheap attack stop
// working, and the cheap attack is most of the volume. Vercel BotID is the
// answer for the determined case.
//
// Key material: FORM_TOKEN_SECRET if set, else UNSUBSCRIBE_SECRET. Sharing a key
// across purposes is safe here because the payload is domain-separated by the
// prefix below — the same technique signUnsubReceipt() already uses to keep
// receipts from being confused with unsubscribe tokens.
const SECRET = process.env.FORM_TOKEN_SECRET || process.env.UNSUBSCRIBE_SECRET;

const DOMAIN = "contact-form:v1:";

/** A human cannot complete five fields faster than this. Autofill plus an
 *  immediate click is the realistic floor, so this stays deliberately low —
 *  rejecting a real lead costs far more than letting one bot through. */
export const MIN_AGE_MS = 3_000;

/** Tokens stop verifying eventually so one cannot be minted and replayed for
 *  weeks. Generous, because the security value is in the minimum, not the
 *  maximum, and expiring someone's open tab is a real cost. */
export const MAX_AGE_MS = 6 * 60 * 60 * 1000;

/** True when a signing key exists. Without one the check is skipped rather than
 *  failing every submission — see the caller. */
export const isConfigured = Boolean(SECRET);

function sign(payload: string): string {
  if (!SECRET) throw new Error("no form token secret configured");
  return createHmac("sha256", SECRET).update(DOMAIN + payload).digest("base64url");
}

function safeEqual(givenRaw: string, expectedRaw: string) {
  const given = Buffer.from(givenRaw);
  const expected = Buffer.from(expectedRaw);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Mint a token stamped with the current time. */
export function mintFormToken(): string {
  const issued = String(Date.now());
  return `${Buffer.from(issued).toString("base64url")}.${sign(issued)}`;
}

export type TokenVerdict =
  | { ok: true }
  | { ok: false; reason: "missing" | "malformed" | "too_fast" | "expired" };

/**
 * Verify a token's signature and age. Constant-time comparison, and the age is
 * read from the signed payload rather than anything the client can set.
 */
export function verifyFormToken(token: unknown, now = Date.now()): TokenVerdict {
  if (typeof token !== "string" || !token) return { ok: false, reason: "missing" };

  const dot = token.indexOf(".");
  if (dot < 1) return { ok: false, reason: "malformed" };

  const issuedRaw = Buffer.from(token.slice(0, dot), "base64url").toString("utf8");
  if (!/^\d+$/.test(issuedRaw)) return { ok: false, reason: "malformed" };

  let expected: string;
  try {
    expected = sign(issuedRaw);
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (!safeEqual(token.slice(dot + 1), expected)) return { ok: false, reason: "malformed" };

  const age = now - Number(issuedRaw);
  // A negative age means a clock skew or a forged-but-correctly-signed future
  // stamp; treat it as too fast rather than letting it through.
  if (age < MIN_AGE_MS) return { ok: false, reason: "too_fast" };
  if (age > MAX_AGE_MS) return { ok: false, reason: "expired" };

  return { ok: true };
}
