import type { APIContext } from "astro";
import {
  verifyUnsubToken,
  unsubscribeEmail,
  unsubscribeConfigured,
  unsubscribeConfirmationUrl,
} from "@/server/email/unsubscribe";

export const prerender = false;

/** RFC 8058: a valid token POST needs no session or further confirmation.
 * Acknowledge only a completed update; empty failures expose no recipient data
 * and allow the mail provider to retry the same idempotent request. */
export async function POST({ url }: APIContext) {
  const headers = {
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  };
  if (!unsubscribeConfigured()) {
    console.error("One-click unsubscribe is not configured");
    return new Response(null, {
      status: 503,
      headers: { ...headers, "Retry-After": "60" },
    });
  }
  const email = verifyUnsubToken(url.searchParams.get("token"));
  if (!email) return new Response(null, { status: 400, headers });
  const result = await unsubscribeEmail(email);
  if (!result.ok) {
    console.error("One-click unsubscribe failed:", result.reason);
    return new Response(null, {
      status: 503,
      headers: { ...headers, "Retry-After": "60" },
    });
  }
  return new Response(null, { status: 200, headers });
}

/** A GET on either URL opens the website confirmation; link scanners cannot change consent. */
export function GET({ url }: APIContext) {
  const token = url.searchParams.get("token") ?? "";
  return new Response(null, {
    status: 307,
    headers: {
      Location: unsubscribeConfirmationUrl(token),
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

/** Reject unsupported methods without disclosing token or recipient data. */
export const ALL = () =>
  new Response(null, {
    status: 405,
    headers: {
      Allow: "GET, POST",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
