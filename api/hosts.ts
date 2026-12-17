/**
 * Which part of Aro answers a request, decided by host: the API, the download
 * address (get.ts), the www redirect, or the website. `routeRequest` takes the website as a function so the Worker can
 * pass the Next.js handler and tests can pass a stand-in. Every answer carries
 * the security headers.
 */
import { diffuseResponse } from "./diffuse.ts";
import { unsubscribeEndpoint } from "./email/endpoint.ts";
import { getResponse } from "./get.ts";

const API_HOSTS = new Set(["api.aro.computer", "api.localhost"]);
const GET_HOSTS = new Set(["get.aro.computer", "get.localhost"]);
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

/** Answers a website request; the Worker passes the Next.js handler. */
export type Site = (request: Request) => Promise<Response>;

/** Route one request by host: API, downloads, www redirect, or the website. */
export async function routeRequest(
  request: Request,
  env: Env,
  site: Site,
): Promise<Response> {
  const url = new URL(request.url);
  const host =
    request.headers.get("host")?.split(":")[0].toLowerCase() ?? url.hostname;
  if (API_HOSTS.has(host)) return apiResponse(request, env);
  if (GET_HOSTS.has(host)) {
    const response = getResponse(request);
    return withSecurityHeaders(
      request.method === "HEAD" ? new Response(null, response) : response,
    );
  }
  // Emails sent before October 21, 2026 put one-click unsubscribe here, on the
  // website's host; keep them working by answering as the API host does.
  if (url.pathname === "/api/unsubscribe") {
    url.pathname = "/unsubscribe";
    return apiResponse(new Request(url, request), env);
  }
  const canonical = HOST_REDIRECTS.get(host);
  if (canonical) {
    url.hostname = canonical;
    return withSecurityHeaders(Response.redirect(url.toString(), 308));
  }
  return withSecurityHeaders(await site(request));
}
