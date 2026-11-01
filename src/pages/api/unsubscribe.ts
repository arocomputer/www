import type { APIContext } from "astro";
import {
  verifyUnsubToken,
  unsubscribeEmail,
  unsubscribeConfigured,
  unsubscribeConfirmationUrl,
} from "@/server/email/unsubscribe";

export const prerender = false;

/** Private, uncached answers: requests carry a bearer token in the URL. */
const HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

/** RFC 8058: a valid token POST needs no session or further confirmation.
 * Acknowledge only a completed update; empty failures expose no recipient data
 * and allow the mail provider to retry the same idempotent request. */
export async function POST({ url }: APIContext) {
  if (!unsubscribeConfigured()) {
    console.error("One-click unsubscribe is not configured");
    return new Response(null, {
      status: 503,
      headers: { ...HEADERS, "Retry-After": "60" },
    });
  }
  const email = verifyUnsubToken(url.searchParams.get("token"));
  if (!email) return new Response(null, { status: 400, headers: HEADERS });
  const result = await unsubscribeEmail(email);
  if (!result.ok) {
    console.error("One-click unsubscribe failed:", result.reason);
    return new Response(null, {
      status: 503,
      headers: { ...HEADERS, "Retry-After": "60" },
    });
  }
  return new Response(null, { status: 200, headers: HEADERS });
}

/** A GET on either URL opens the website confirmation; link scanners cannot change consent. */
export function GET({ url }: APIContext) {
  const token = url.searchParams.get("token") ?? "";
  return new Response(null, {
    status: 307,
    headers: { ...HEADERS, Location: unsubscribeConfirmationUrl(token) },
  });
}

/** HEAD answers like GET; Astro drops the body. Exported because `ALL` would otherwise take it. */
export const HEAD = GET;

/** Reject unsupported methods without disclosing token or recipient data. */
export const ALL = () =>
  new Response(null, {
    status: 405,
    headers: { ...HEADERS, Allow: "GET, HEAD, POST" },
  });
