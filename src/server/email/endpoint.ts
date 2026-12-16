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
