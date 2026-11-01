/**
 * Diffuse's hosted GitHub App surface, served under `/diffuse` on api.aro.computer.
 *
 * Only what works without storage or App credentials exists: a health check,
 * signature-verified webhook intake that acknowledges but does not process
 * events, and placeholder redirects for the App's Setup URL and user
 * authorization callback. The GitHub App is not registered yet; the route
 * status and the owner's go-live steps are in docs/operations.md.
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
 * `DIFFUSE_WEBHOOK_SECRET`; `headers` are the API's shared response headers.
 * The caller adds the site-wide security headers.
 */
export async function diffuseResponse(
  request: Request,
  secret: string | undefined,
  headers: Record<string, string>,
): Promise<Response> {
  const { pathname } = new URL(request.url);
  const { method } = request;
  const json = (
    status: number,
    body: unknown,
    extra?: Record<string, string>,
  ) => Response.json(body, { status, headers: { ...headers, ...extra } });
  const read = ["GET", "HEAD"].includes(method);
  const strip = (response: Response) =>
    method === "HEAD" ? new Response(null, response) : response;

  if (pathname === "/diffuse" || pathname === "/diffuse/health") {
    if (!read)
      return json(405, { error: "Method not allowed" }, { Allow: "GET, HEAD" });
    return strip(json(200, { status: "ok" }));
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
    // Never log the body, signature, or secret: a rejected request stays opaque.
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
      headers: { ...headers, Location: HOME },
    });
  }

  return strip(json(404, { error: "Not found" }));
}
