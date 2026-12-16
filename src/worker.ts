/**
 * Aro's Cloudflare Worker: the API host and host-level redirects. It holds no
 * website; until a new site is wired in, other requests answer 404. A site
 * framework that brings its own Worker should import `apiResponse` and route
 * API hosts to it before handling anything else.
 */
import { diffuseResponse } from "./server/diffuse.ts";
import { unsubscribeEndpoint } from "./server/email/endpoint.ts";

const API_HOSTS = new Set(["api.aro.computer", "api.localhost"]);
const HOST_REDIRECTS = new Map([["www.aro.computer", "aro.computer"]]);

const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  "strict-transport-security": "max-age=63072000",
};

/** Headers every API response carries, applied once by `apiResponse`. */
const API_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

/** Add the security headers a response doesn't already set. */
function withSecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS))
    if (!secured.headers.has(name)) secured.headers.set(name, value);
  return secured;
}

/** Whether a URL belongs to a path namespace, including its exact root. */
function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/**
 * Serve an API-host request: the JSON identity, a robots policy that excludes all
 * crawlers, the Diffuse hub under `/diffuse`, one-click unsubscribe, and a JSON
 * 404 for everything else. Every answer gets the API and security headers, and
 * HEAD answers drop their body.
 */
export async function apiResponse(
  request: Request,
  env: Env,
): Promise<Response> {
  const response = await apiRoute(request, env);
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(API_HEADERS))
    headers.set(name, value);
  return withSecurityHeaders(
    new Response(request.method === "HEAD" ? null : response.body, {
      status: response.status,
      headers,
    }),
  );
}

/** Route one API request to its handler; `apiResponse` finishes the headers. */
async function apiRoute(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const read = ["GET", "HEAD"].includes(request.method);
  if (url.pathname === "/robots.txt" && read) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (under(url.pathname, "/diffuse"))
    return diffuseResponse(request, env.DIFFUSE_WEBHOOK_SECRET);
  if (url.pathname === "/unsubscribe") return unsubscribeEndpoint(request);
  const root = url.pathname === "/" && read;
  return Response.json(root ? { name: "Aro API" } : { error: "Not found" }, {
    status: root ? 200 : 404,
  });
}

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const host =
      request.headers.get("host")?.split(":")[0].toLowerCase() ?? url.hostname;
    if (API_HOSTS.has(host)) return apiResponse(request, env);
    const canonical = HOST_REDIRECTS.get(host);
    if (canonical) {
      url.hostname = canonical;
      return withSecurityHeaders(Response.redirect(url.toString(), 308));
    }
    return withSecurityHeaders(new Response(null, { status: 404 }));
  },
} satisfies ExportedHandler<Env>;
