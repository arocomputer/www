/**
 * Talk to the built Worker preview with explicit Host headers. Run it first:
 * `npm run build && node scripts/preview.mjs`; ROUTING_TEST_ORIGIN overrides the port.
 */
import { request as httpRequest } from "node:http";

export const origin =
  process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/**
 * Send explicit Host headers and the path exactly as given, without fetch or URL
 * normalizing either. Resolves the response once its body is read; the text is
 * on `response.body`.
 */
export function request(path, host, method = "GET", body, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      origin,
      { path, method, headers: host ? { host, ...headers } : headers },
      (response) => {
        let text = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (text += chunk));
        response.on("end", () =>
          resolve(Object.assign(response, { body: text })),
        );
      },
    );
    req.end(body);
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** `request` shaped as `{ response, body }` for tests that read the body. */
export async function page(path, host, method = "GET") {
  const response = await request(path, host, method);
  return { response, body: response.body };
}
