/**
 * Talk to the built Worker preview with explicit Host headers. Run it first:
 * `npm run build && node scripts/preview.mjs`; ROUTING_TEST_ORIGIN overrides the port.
 */
import { request as httpRequest } from "node:http";

export const origin =
  process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/** Send explicit Host headers without fetch normalizing them to the connection URL. */
export function request(path, host, method = "GET", body, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      new URL(path, origin),
      { method, headers: host ? { host, ...headers } : headers },
      (response) => {
        response.resume();
        resolve(response);
      },
    );
    req.end(body);
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** Read one response's body while preserving the same explicit host behavior. */
export function page(path, host, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      new URL(path, origin),
      { method, headers: host ? { host } : {} },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ response, body }));
      },
    );
    req.end();
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}
