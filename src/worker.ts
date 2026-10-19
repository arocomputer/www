/**
 * The Worker in front of Astro serves Aro at aro.computer and e at
 * e.aro.computer. Each site has a named directory in `src/pages` (`aro/`, `e/`);
 * this entry maps each public host onto that internal prefix so public URLs
 * stay clean, applies the browser security headers, and serves the site's own
 * 404 page for anything missing. Everything else is Astro.
 */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { DOCS_ALIASES } from "./sites/e/data/docs-aliases";
import { ARO_POLICY_ANCHORS, E_POLICY_ANCHORS } from "./shared/policy-routes";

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
  "/docs/safety": "/docs/sandboxing",
  "/legal/safety": "/docs/sandboxing",
  "/legal/license": "https://github.com/arocomputer/e/blob/main/LICENSE",
  // e takes questions by email; the contact page is gone.
  "/contact": "/",
  ...DOCS_ALIASES,
};

/** Redirect to a maintained path or external resource, retaining the query before any anchor. */
function redirect(url: URL, pathname: string, status = 308): Response {
  const target = new URL(pathname, url);
  target.search = url.search;
  const location =
    target.origin === url.origin
      ? target.pathname + target.search + target.hash
      : target.toString();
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

/** Apply browser defaults while retaining explicitly private no-referrer responses. */
function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === "referrer-policy" && headers.get(name) === "no-referrer")
      continue;
    headers.set(name, value);
  }
  return new Response(response.body, { status: response.status, headers });
}

/** Move a request to another host, keeping its path, query, and fragment. */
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

    const eHost = !!host && E_HOSTS.has(host);
    // Dev serves both sites at internal prefixes; normalize only for policy lookup.
    const internalE = import.meta.env.DEV && under(url.pathname, "/e");
    const internalAro = import.meta.env.DEV && under(url.pathname, "/aro");
    const policyPath = internalE
      ? url.pathname.slice(2)
      : internalAro
        ? url.pathname.slice(4)
        : url.pathname;
    const anchor = (eHost || internalE ? E_POLICY_ANCHORS : ARO_POLICY_ANCHORS)[
      policyPath
    ];
    if (anchor !== undefined) {
      if (import.meta.env.DEV) {
        const response = redirect(url, `/privacy${anchor ? `#${anchor}` : ""}`);
        // Dev's referrer-based product routing must not send this request back into e.
        response.headers.set("referrer-policy", "no-referrer");
        return response;
      }
      if (!eHost) return redirect(url, `/privacy${anchor ? `#${anchor}` : ""}`);
      url.pathname = "/privacy";
      url.hash = anchor;
      const local = host === "e.localhost";
      return redirectHost(url, local ? "localhost" : "aro.computer", local);
    }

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
