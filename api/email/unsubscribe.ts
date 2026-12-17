/**
 * Encrypt unsubscribe links, sign success receipts, and update Resend consent.
 *
 * New links carry randomized, versioned AES-256-GCM tokens (`v1`) under a key
 * derived from UNSUBSCRIBE_SECRET, so a decoded URL shows ciphertext, not an
 * address. Already-issued base64url/HMAC links still verify, but none are
 * minted. Tokens and receipts never expire, and every link is a bearer
 * capability: keep them out of request and analytics logs.
 *
 * To rotate the key: generate one with `openssl rand -base64 32`; add the
 * current secret's exact value to the comma-separated
 * UNSUBSCRIBE_PREVIOUS_SECRETS, keeping older keys; then set the new
 * UNSUBSCRIBE_SECRET. Do both on the Worker and in the campaign environment.
 * Old keys only verify, and removing one breaks every link that used it, so
 * keep them while their messages matter. A compromised key is the exception:
 * remove it, and offer the email support fallback and new links.
 */
import { Buffer } from "node:buffer";
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const SITE_URL = (process.env.SITE_URL || "https://aro.computer").replace(
  /\/+$/,
  "",
);
const API_URL = (process.env.API_URL || "https://api.aro.computer").replace(
  /\/+$/,
  "",
);
const SECRET = process.env.UNSUBSCRIBE_SECRET;
const PREVIOUS_SECRETS = (process.env.UNSUBSCRIBE_PREVIOUS_SECRETS || "")
  .split(",")
  .map((key) => key.trim())
  .filter(Boolean);
const SECRETS = [SECRET, ...PREVIOUS_SECRETS].filter((key): key is string =>
  Boolean(key),
);
const RESEND_API_KEY =
  process.env.RESEND_CONTACTS_API_KEY || process.env.RESEND_API_KEY;

/** Normalize the address used in encrypted tokens and provider updates. */
const normalize = (email: string) => email.trim().toLowerCase();

/** Authenticate legacy payloads and success receipts with the selected key. */
function sign(payload: string, secret = SECRET): string {
  if (!secret) throw new Error("UNSUBSCRIBE_SECRET is not set");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Compare equal-length signatures in constant time. */
function safeEqual(givenRaw: string, expectedRaw: string) {
  const given = Buffer.from(givenRaw);
  const expected = Buffer.from(expectedRaw);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Derive a separate encryption key; receipt and legacy HMACs keep their contract. */
function encryptionKey(secret: string): Buffer {
  return createHmac("sha256", secret)
    .update("unsubscribe:encryption:v1")
    .digest();
}

/** Mint a randomized AES-256-GCM token; the recipient is never plaintext in new URLs. */
export function signUnsubToken(email: string): string {
  if (!SECRET) throw new Error("UNSUBSCRIBE_SECRET is not set");
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(SECRET), nonce);
  cipher.setAAD(Buffer.from("unsubscribe:v1"));
  const ciphertext = Buffer.concat([
    cipher.update(normalize(email), "utf8"),
    cipher.final(),
  ]);
  return [
    "v1",
    nonce.toString("base64url"),
    ciphertext.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
  ].join(".");
}

/** Check runtime configuration before interpreting a one-click request as invalid. */
export function unsubscribeConfigured(): boolean {
  return Boolean(SECRET && RESEND_API_KEY);
}

/** Bind the success receipt to a completed unsubscribe token. Receipts do not expire. */
export function signUnsubReceipt(token: string): string {
  return sign(`unsubscribe:done:${token}`);
}

/** Accept a success receipt only for its signed unsubscribe token. */
export function verifyUnsubReceipt(
  token: string | null | undefined,
  receipt: string | null | undefined,
): boolean {
  if (!token || !receipt || !SECRET) return false;
  try {
    return SECRETS.some((secret) =>
      safeEqual(receipt, sign(`unsubscribe:done:${token}`, secret)),
    );
  } catch {
    return false;
  }
}

/** Recover authenticated v1 tokens or already-issued legacy links, using retained keys. */
export function verifyUnsubToken(
  token: string | null | undefined,
): string | null {
  if (!token || !SECRET || token.length > 2048) return null;
  const parts = token.split(".");
  if (parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
  for (const secret of SECRETS) {
    try {
      if (parts.length === 4 && parts[0] === "v1") {
        const nonce = Buffer.from(parts[1], "base64url");
        const tag = Buffer.from(parts[3], "base64url");
        if (nonce.length !== 12 || tag.length !== 16) return null;
        const decipher = createDecipheriv(
          "aes-256-gcm",
          encryptionKey(secret),
          nonce,
        );
        decipher.setAAD(Buffer.from("unsubscribe:v1"));
        decipher.setAuthTag(tag);
        return Buffer.concat([
          decipher.update(Buffer.from(parts[2], "base64url")),
          decipher.final(),
        ]).toString("utf8");
      }
      if (parts.length === 2) {
        const email = Buffer.from(parts[0], "base64url").toString("utf8");
        if (safeEqual(parts[1], sign(email, secret))) return email;
      }
    } catch {
      // Node's decipher.final() throws when the tag doesn't match this key;
      // the link may be under a retained one, so try the next.
    }
  }
  return null;
}

export type UnsubResult =
  { ok: true } | { ok: false; reason: "not_configured" | "failed" };

/** Set the contact to unsubscribed globally in Resend (team-wide opt-out). */
export async function unsubscribeEmail(email: string): Promise<UnsubResult> {
  if (!RESEND_API_KEY) return { ok: false, reason: "not_configured" };
  try {
    const res = await fetch(
      `https://api.resend.com/contacts/${encodeURIComponent(normalize(email))}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ unsubscribed: true }),
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!res.ok) {
      // Provider bodies can contain recipient data; log only the status.
      console.error("Resend unsubscribe failed:", res.status);
      return { ok: false, reason: "failed" };
    }
  } catch {
    console.error("Resend unsubscribe request failed or timed out");
    return { ok: false, reason: "failed" };
  }
  return { ok: true };
}

/** The confirmation page always belongs to the website, never to the API hostname. */
export function unsubscribeConfirmationUrl(token: string): string {
  return `${SITE_URL}/unsubscribe?token=${encodeURIComponent(token)}`;
}

/** Link from an email body to the branded unsubscribe page. */
export function unsubscribeUrl(email: string): string {
  return unsubscribeConfirmationUrl(signUnsubToken(email));
}

/** RFC 8058 one-click headers to attach when sending bulk/marketing email, so
 *  Gmail/Apple Mail render a native Unsubscribe button that POSTs to our API. */
export function unsubscribeHeaders(email: string): Record<string, string> {
  const token = encodeURIComponent(signUnsubToken(email));
  return {
    "List-Unsubscribe": `<${API_URL}/unsubscribe?token=${token}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

export function maskEmail(email: string): string {
  const [user, domain] = normalize(email).split("@");
  if (!domain) return email;
  const shown =
    user.length <= 2
      ? user
      : `${user[0]}${"•".repeat(Math.min(user.length - 2, 6))}${user[user.length - 1]}`;
  return `${shown}@${domain}`;
}
