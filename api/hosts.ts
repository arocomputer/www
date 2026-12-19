/**
 * Which part of Aro answers a request, decided by host: the API, the download
 * address (get.ts), the code reader (blob.ts, which is website pages), the
 * www redirect, a Go import path (go.ts), or the website. `routeRequest` takes the website as a function so the Worker can
 * pass the Next.js handler and tests can pass a stand-in. Every answer carries
 * the security headers.
 */
import { BLOB_HOSTS, BLOB_ROOT, blobPath, serveBlob } from "./blob.ts";
import { unsubscribeEndpoint } from "./email/endpoint.ts";
import { getResponse } from "./get.ts";
import { goImport } from "./go.ts";

const API_HOSTS = new Set(["api.aro.computer", "api.localhost"]);
const GET_HOSTS = new Set(["get.aro.computer", "get.localhost"]);
const SITE = "https://aro.computer/";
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
 * crawlers, the Diffuse health fallback, one-click unsubscribe, and a JSON
 * 404 for everything else. Every answer gets the API and security headers, and
 * HEAD answers drop their body.
 */
async function apiResponse(request: Request): Promise<Response> {
  const response = await apiRoute(request);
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
async function apiRoute(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const read = ["GET", "HEAD"].includes(request.method);
  if (url.pathname === "/robots.txt" && read) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  // Cloudflare's exact /diffuse route misses URLs with a query string.
  if (url.pathname === "/diffuse")
    return read
      ? Response.json({ status: "ok" })
      : Response.json(
          { error: "Method not allowed" },
          { status: 405, headers: { Allow: "GET, HEAD" } },
        );
  if (url.pathname === "/unsubscribe") return unsubscribeEndpoint(request);
  const root = url.pathname === "/" && read;
  return Response.json(root ? { name: "Aro API" } : { error: "Not found" }, {
    status: root ? 200 : 404,
  });
}

/** Answers a website request; the Worker passes the Next.js handler. */
export type Site = (request: Request) => Promise<Response>;

/** Route one request by host: API, downloads, blob, www redirect, or the website. */
export async function routeRequest(
  request: Request,
  env: Env,
  site: Site,
  /** The Worker's context, for keeping blob pages; left out, nothing is kept. */
  ctx?: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const host =
    request.headers.get("host")?.split(":")[0].toLowerCase() ?? url.hostname;
  if (API_HOSTS.has(host)) return apiResponse(request);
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
    return apiResponse(new Request(url, request));
  }
  if (BLOB_HOSTS.has(host)) {
    // Each repository is its own front page; the bare host is the website's.
    if (url.pathname === "/")
      return withSecurityHeaders(Response.redirect(SITE, 302));
    const inside = blobPath(url.pathname);
    if (!inside) return withSecurityHeaders(await site(request));
    const page = new Request(new URL(inside + url.search, url), request);
    if (!ctx || request.method !== "GET" || typeof caches === "undefined")
      return withSecurityHeaders(await site(page));
    const visitor = request.headers.get("cf-connecting-ip") ?? "";
    return withSecurityHeaders(
      await serveBlob(
        request,
        {
          cache: (caches as unknown as { default: Cache }).default,
          later: (work) => ctx.waitUntil(work),
          version: env.CF_VERSION_METADATA?.id ?? "dev",
          allowed: async () =>
            (await env.BLOB_PAGES?.limit({ key: visitor }))?.success ?? true,
        },
        () => site(page),
      ),
    );
  }
  // The blob pages have one address: their own host.
  if (host === "aro.computer" && under(url.pathname, BLOB_ROOT)) {
    const rest = url.pathname.slice(BLOB_ROOT.length);
    if (!rest || rest === "/")
      return withSecurityHeaders(Response.redirect(SITE, 302));
    url.hostname = "blob.aro.computer";
    url.pathname = rest;
    return withSecurityHeaders(Response.redirect(url.toString(), 308));
  }
  const canonical = HOST_REDIRECTS.get(host);
  if (canonical) {
    url.hostname = canonical;
    return withSecurityHeaders(Response.redirect(url.toString(), 308));
  }
  const forGo = host === "aro.computer" && goImport(url);
  if (forGo) return withSecurityHeaders(forGo);
  return withSecurityHeaders(await site(request));
}
