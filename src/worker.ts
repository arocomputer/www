/**
 * The Worker in front of Astro: one deployment answers aro.computer and
 * e.aro.computer and aero.aro.computer. Every site has a named directory in
 * `src/pages`; this entry maps each public host onto that internal prefix so
 * public URLs stay clean, applies the browser security headers, and serves the
 * site's own 404 page for anything missing. Everything else is Astro.
 */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { DOCS_ALIASES } from "./sites/e/data/docs-aliases";

export { RateLimiter } from "./shared/contact/rate-limiter";

const E_HOSTS = new Set(["e.aro.computer", "e.localhost"]);
const AERO_HOSTS = new Set(["aero.aro.computer", "aero.localhost"]);
const HOST_REDIRECTS = new Map([
  ["www.aro.computer", "aro.computer"],
  ["intuitum.sh", "aro.computer"],
  ["www.intuitum.sh", "aro.computer"],
  ["e.intuitum.sh", "e.aro.computer"],
]);
const SECURITY_HEADERS: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  "strict-transport-security": "max-age=63072000",
};

/** Redirects every host shares, keyed by the internal (`/e`-prefixed) path. */
const REDIRECTS: Record<string, string> = {
  "/blog": "/writings",
  "/writings/what-it-means-for-software-to-reason": "/writings",
  "/e/docs/safety": "/e/legal/safety",
  ...Object.fromEntries(
    Object.entries(DOCS_ALIASES).map(([from, to]) => [`/e${from}`, `/e${to}`]),
  ),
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

function withSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS))
    headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

/** Move an old or non-canonical hostname to its Aro equivalent. */
function redirectHost(url: URL, hostname: string): Response {
  url.protocol = "https:";
  url.hostname = hostname;
  url.port = "";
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

/** Map a product-host path onto the internal `/e` tree, or answer with a redirect. */
function productRoute(url: URL): Response | string {
  const { pathname } = url;
  if (pathname === "/e" || pathname.startsWith("/e/"))
    return redirect(url, pathname.slice(2) || "/");
  const alias = DOCS_ALIASES[pathname];
  if (alias) return redirect(url, alias);
  // Shared endpoints and Astro's bundled CSS/JS live outside the /e tree.
  if (
    pathname === "/api/contact" ||
    pathname === "/api/form-token" ||
    pathname.startsWith("/_astro/")
  )
    return pathname;
  if (pathname === "/favicon.ico") return "/e/icon.svg";
  return `/e${pathname === "/" ? "" : pathname}`;
}

/** Map an Aero-host path onto the internal `/aero` tree, or answer with a redirect. */
function aeroRoute(url: URL): Response | string {
  const { pathname } = url;
  if (pathname === "/aero" || pathname.startsWith("/aero/"))
    return redirect(url, pathname.slice(5) || "/");
  if (pathname.startsWith("/_astro/")) return pathname;
  if (pathname === "/favicon.ico") return "/aero/icon.svg";
  return `/aero${pathname === "/" ? "" : pathname}`;
}

/** Map the apex host onto Aro while leaving product previews and APIs intact. */
function aroRoute(url: URL): Response | string {
  const { pathname } = url;
  if (pathname === "/aro" || pathname.startsWith("/aro/"))
    return redirect(url, pathname.slice(4) || "/");
  if (
    pathname === "/e" ||
    pathname.startsWith("/e/") ||
    pathname === "/aero" ||
    pathname.startsWith("/aero/") ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_astro/")
  )
    return pathname;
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

    const isAeroHost = Boolean(host && AERO_HOSTS.has(host));
    const isEHost = Boolean(host && E_HOSTS.has(host));
    if (!isAeroHost && !isEHost) {
      if (url.pathname.startsWith("/blog/"))
        return redirect(
          url,
          `/writings/${url.pathname.slice("/blog/".length)}`,
        );
      const publicRedirect = REDIRECTS[url.pathname];
      if (publicRedirect) return redirect(url, publicRedirect);
    }

    let internal: string;
    if (isAeroHost) {
      const route = aeroRoute(url);
      if (route instanceof Response) return route;
      internal = route;
    } else if (isEHost) {
      const route = productRoute(url);
      if (route instanceof Response) return route;
      internal = route;
    } else {
      const route = aroRoute(url);
      if (route instanceof Response) return route;
      internal = route;
    }
    const legacy = REDIRECTS[internal];
    if (legacy) return redirect(url, legacy);

    if (internal !== url.pathname) {
      url.pathname = internal;
      request = new Request(url.toString(), request);
    }
    let response = await astro.fetch(request, env, ctx);
    const site404 = internal.startsWith("/aero/")
      ? "/aero/404"
      : internal.startsWith("/e/")
        ? "/e/404"
        : internal.startsWith("/aro/")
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
