/**
 * Diffuse's hosted GitHub App surface, served under `/diffuse` on api.aro.computer.
 *
 * Only what works without storage or App credentials exists: a health check,
 * signature-verified webhook intake that acknowledges but does not process
 * events, and placeholder redirects for the App's Setup URL and user
 * authorization callback. Answers are JSON with the API headers:
 *
 *   GET /diffuse, /diffuse/health    200 {"status":"ok"}; HEAD works too
 *   POST /diffuse/github/webhook     verifies X-Hub-Signature-256 over the raw
 *                                    body (1 MiB cap, else 413); ping 200,
 *                                    other events 202, then thrown away
 *   GET /diffuse/github/setup,       302 to diffuse.aro.computer, dropping the
 *       /diffuse/github/callback     query so an OAuth code is never forwarded
 *   anything else                    404; other methods on known routes 405
 *
 * Without DIFFUSE_WEBHOOK_SECRET the webhook answers 503 and verifies nothing.
 * There is no storage yet, so nothing deduplicates on X-GitHub-Delivery.
 * Handlers never log bodies, signatures or secrets.
 *
 * The GitHub App is not registered yet. To go live, the owner generates a
 * secret (`openssl rand -base64 32`), enters it in the App's webhook settings,
 * sets the same value with `npx wrangler secret put DIFFUSE_WEBHOOK_SECRET`,
 * and sends a ping from the App's settings, expecting 200 in its delivery log.
 */

const HOME = "https://diffuse.aro.computer/";
const MAX_BODY_BYTES = 1024 * 1024;
const encoder = new TextEncoder();

/** Whether a `sha256=<hex>` header is GitHub's HMAC-SHA256 of the raw body under this secret. */
export async function verifyGitHubSignature(
  secret: string,
  body: Uint8Array<ArrayBuffer>,
  header: string | null,
): Promise<boolean> {
  const hex = header?.match(/^sha256=([0-9a-f]{64})$/i)?.[1];
  if (!hex) return false;
  const signature = Uint8Array.from(hex.match(/../g)!, (byte) =>
    parseInt(byte, 16),
  );
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  // subtle.verify compares the MAC in constant time.
  return crypto.subtle.verify("HMAC", key, signature, body);
}

/** Read the whole body as bytes, or null once it exceeds the limit. */
async function readBody(
  request: Request,
  limit: number,
): Promise<Uint8Array<ArrayBuffer> | null> {
  if (Number(request.headers.get("content-length")) > limit) return null;
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

/**
 * Answer a `/diffuse` request on an API host. `secret` is the Worker secret
 * `DIFFUSE_WEBHOOK_SECRET`. The caller adds the API and security headers and
 * drops the body of HEAD answers.
 */
export async function diffuseResponse(
  request: Request,
  secret: string | undefined,
): Promise<Response> {
  const { pathname } = new URL(request.url);
  const { method } = request;
  const json = (
    status: number,
    body: unknown,
    extra?: Record<string, string>,
  ) => Response.json(body, { status, headers: extra });
  const read = ["GET", "HEAD"].includes(method);

  if (pathname === "/diffuse" || pathname === "/diffuse/health") {
    if (!read)
      return json(405, { error: "Method not allowed" }, { Allow: "GET, HEAD" });
    return json(200, { status: "ok" });
  }

  if (pathname === "/diffuse/github/webhook") {
    if (method !== "POST")
      return json(405, { error: "Method not allowed" }, { Allow: "POST" });
    if (!secret) return json(503, { error: "not configured" });
    const body = await readBody(request, MAX_BODY_BYTES);
    if (!body) return json(413, { error: "Payload too large" });
    const signed = await verifyGitHubSignature(
      secret,
      body,
      request.headers.get("X-Hub-Signature-256"),
    );
    if (!signed) return json(401, { error: "Unauthorized" });
    const event = request.headers.get("X-GitHub-Event");
    // Events are acknowledged, not acted on. Processing, and deduplication on
    // X-GitHub-Delivery, arrive with the storage binding; GitHub's 10-second
    // delivery limit means this handler must stay this quick.
    if (event === "ping") return json(200, { ok: true });
    return json(202, { accepted: true });
  }

  // Placeholders for the App's Setup URL and user authorization callback. The
  // query can carry an OAuth `code`, so it is dropped rather than forwarded.
  if (
    pathname === "/diffuse/github/setup" ||
    pathname === "/diffuse/github/callback"
  ) {
    if (!read)
      return json(405, { error: "Method not allowed" }, { Allow: "GET, HEAD" });
    return new Response(null, {
      status: 302,
      headers: { Location: HOME },
    });
  }

  return json(404, { error: "Not found" });
}
