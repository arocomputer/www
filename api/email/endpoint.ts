import {
  verifyUnsubToken,
  unsubscribeEmail,
  unsubscribeConfigured,
  unsubscribeConfirmationUrl,
} from "./unsubscribe.ts";

/** Private, uncached answers: requests carry a bearer token in the URL. */
const HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

/**
 * One-click unsubscribe at `api.aro.computer/unsubscribe` (RFC 8058).
 * POST with a valid token unsubscribes without a session or confirmation, and is
 * acknowledged only once the update completes; failures expose no recipient data
 * and let the mail provider retry. GET and HEAD send people to the website's
 * confirmation page, so link scanners cannot change consent. Other methods get 405.
 *
 * Answers are empty: 200 once Resend accepts the idempotent opt-out; 503 with
 * Retry-After: 60 when configuration, the provider or the network fails, and a
 * 503 never claims consent changed; 400 for a missing or invalid token. There
 * is no retry queue, so watch for repeated failures in the Worker's logs. Keep
 * this route on the API host for as long as delivered emails need to work:
 * mail providers mustn't have to follow a redirect for a POST. (The old
 * aro.computer/api/unsubscribe links reach the site's 404 page.)
 */
export async function unsubscribeEndpoint(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (request.method === "GET" || request.method === "HEAD") {
    return new Response(null, {
      status: 307,
      headers: {
        ...HEADERS,
        Location: unsubscribeConfirmationUrl(token ?? ""),
      },
    });
  }
  if (request.method !== "POST") {
    return new Response(null, {
      status: 405,
      headers: { ...HEADERS, Allow: "GET, HEAD, POST" },
    });
  }
  if (!unsubscribeConfigured()) {
    console.error("One-click unsubscribe is not configured");
    return new Response(null, {
      status: 503,
      headers: { ...HEADERS, "Retry-After": "60" },
    });
  }
  const email = verifyUnsubToken(token);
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
