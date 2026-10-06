/**
 * The Worker in front of Astro serves Aro at aro.computer and e at
 * e.aro.computer. Each site has a named directory in `src/pages` (`aro/`, `e/`);
 * this entry maps each public host onto that internal prefix so public URLs
 * stay clean, applies the browser security headers, and serves the site's own
 * 404 page for anything missing. Everything else is Astro.
 */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { DOCS_ALIASES } from "./sites/e/data/docs-aliases";

const E_HOSTS = new Set(["e.aro.computer", "e.localhost"]);
const HOST_REDIRECTS = new Map([["www.aro.computer", "aro.computer"]]);
const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  "strict-transport-security": "max-age=63072000",
};

/** Retired Aro paths, keyed by public path. */
const ARO_REDIRECTS: Record<string, string> = {
  "/blog": "/writings",
  "/writings/what-it-means-for-software-to-reason": "/writings",
};

/** Retired e paths, keyed by public path on e's host. */
const E_REDIRECTS: Record<string, string> = {
  "/docs/safety": "/legal/safety",
  // e takes questions by email; the contact page is gone.
  "/contact": "/",
  ...DOCS_ALIASES,
};

/** A relative redirect shaped like the one Vercel sent: plain-text body and a refresh fallback. */
function redirect(url: URL, pathname: string, status = 308): Response {
  const location = pathname + url.search;
  return withSecurityHeaders(
    new Response("Redirecting...", {
      status,
      headers: {
        location,
        refresh: `0;url=${location}`,
        "content-type": "text/plain",
        "cache-control": "public, max-age=0, must-revalidate",
      },
    }),
  );
}

/** Apply browser defaults while retaining no-referrer on bearer-token responses. */
function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === "referrer-policy" && headers.get(name) === "no-referrer")
      continue;
    headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, headers });
}

/** Move a request to another host, keeping its path and query. */
function redirectHost(url: URL, hostname: string, local = false): Response {
  if (!local) {
    url.protocol = "https:";
    url.port = "";
  }
  url.hostname = hostname;
  return withSecurityHeaders(
    new Response("Redirecting...", {
      status: 308,
      headers: {
        location: url.toString(),
        refresh: `0;url=${url.toString()}`,
        "content-type": "text/plain",
        "cache-control": "public, max-age=3600",
      },
    }),
  );
}

/** Whether a path lives under the given internal prefix. */
function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Paths every site shares: Astro's bundles and the unsubscribe endpoint. */
function shared(pathname: string): boolean {
  return pathname.startsWith("/_astro/") || under(pathname, "/api");
}

/** Map e's host onto the internal `/e` tree. */
function eRoute(url: URL): Response | string {
  const { pathname } = url;
  if (under(pathname, "/e")) return redirect(url, pathname.slice(2) || "/");
  const retired = E_REDIRECTS[pathname];
  if (retired) return redirect(url, retired);
  if (shared(pathname)) return pathname;
  return `/e${pathname === "/" ? "" : pathname}`;
}

/** Map the apex host onto the internal `/aro` tree; e's old `/e` paths move to its host. */
function aroRoute(url: URL, host: string | undefined): Response | string {
  const { pathname } = url;
  if (under(pathname, "/aro")) return redirect(url, pathname.slice(4) || "/");
  if (under(pathname, "/e")) {
    // `astro dev` keeps e at /e on localhost (astro.config.mjs).
    if (import.meta.env.DEV) return pathname;
    url.pathname = pathname.slice(2) || "/";
    // A local preview stays local: localhost:8787/e moves to e.localhost:8787.
    const local = host === "localhost";
    return redirectHost(url, local ? "e.localhost" : "e.aro.computer", local);
  }
  const retired = ARO_REDIRECTS[pathname];
  if (retired) return redirect(url, retired);
  if (url.pathname.startsWith("/blog/"))
    return redirect(url, `/writings/${url.pathname.slice("/blog/".length)}`);
  if (shared(pathname)) return pathname;
  return `/aro${pathname === "/" ? "" : pathname}`;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const host = request.headers.get("host")?.split(":")[0].toLowerCase();
    const canonicalHost = host && HOST_REDIRECTS.get(host);
    if (canonicalHost) return redirectHost(url, canonicalHost);
    if (url.pathname.length > 1 && url.pathname.endsWith("/"))
      return redirect(url, url.pathname.replace(/\/+$/, ""));

    const route = host && E_HOSTS.has(host) ? eRoute(url) : aroRoute(url, host);
    if (route instanceof Response) return route;
    const internal = route;
    if (internal !== url.pathname) {
      url.pathname = internal;
      request = new Request(url.toString(), request);
    }
    let response = await astro.fetch(request, env, ctx);
    const site404 = under(internal, "/e")
      ? "/e/404"
      : under(internal, "/aro")
        ? "/aro/404"
        : undefined;
    if (response.status === 404 && site404) {
      const page = await env.ASSETS.fetch(new URL(site404, url).toString());
      response = new Response(page.body, {
        status: 404,
        headers: page.headers,
      });
    }
    return withSecurityHeaders(response);
  },
} satisfies ExportedHandler<Env>;
