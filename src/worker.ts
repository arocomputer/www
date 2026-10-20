/** Serve Aro pages and redirect product subdomains to their canonical product pages. */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { ARO_POLICY_ANCHORS } from "./shared/policy-routes";

/** Product hosts are redirects only, including all paths on the former e site. */
const PRODUCT_REDIRECTS = new Map([
  ["diffuse.aro.computer", "/diffuse"],
  ["e.aro.computer", "/e"],
  ["wove.aro.computer", "/wove"],
  ["diffuse.localhost", "/diffuse"],
  ["e.localhost", "/e"],
  ["wove.localhost", "/wove"],
]);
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
  "/writings/room-to-play": "/writings",
  "/writings/tools-worth-keeping": "/writings",
  "/writings/let-it-be-a-file": "/writings",
  "/writings/while-you-wait": "/writings",
  "/writings/the-settings-you-never-open": "/writings",
  "/writings/tell-me-what-happened": "/writings",
  "/writings/where-the-button-was": "/writings",
  "/writings/leaving-something-out": "/writings",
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

/** Astro bundles, its development-only image endpoint, and the unsubscribe endpoint bypass Aro. */
function shared(pathname: string): boolean {
  return (
    pathname.startsWith("/_astro/") ||
    (import.meta.env.DEV && pathname === "/_image") ||
    under(pathname, "/api")
  );
}

/** Map Aro pages onto the internal prefix and retire former /e subpaths. */
function aroRoute(url: URL): Response | string {
  const { pathname } = url;
  if (under(pathname, "/aro")) return redirect(url, pathname.slice(4) || "/");
  if (pathname.startsWith("/e/")) return redirect(url, "/e");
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
    const productPath = host && PRODUCT_REDIRECTS.get(host);
    if (productPath) {
      url.pathname = productPath;
      const local = host!.endsWith(".localhost");
      return redirectHost(url, local ? "localhost" : "aro.computer", local);
    }
    if (url.pathname.length > 1 && url.pathname.endsWith("/"))
      return redirect(url, url.pathname.replace(/\/+$/, ""));

    const policyPath =
      import.meta.env.DEV && under(url.pathname, "/aro")
        ? url.pathname.slice(4)
        : url.pathname;
    const anchor = ARO_POLICY_ANCHORS[policyPath];
    if (anchor !== undefined)
      return redirect(url, `/privacy${anchor ? `#${anchor}` : ""}`);

    const route = aroRoute(url);
    if (route instanceof Response) return route;
    const internal = route;
    if (internal !== url.pathname) {
      url.pathname = internal;
      request = new Request(url.toString(), request);
    }
    const response = await astro.fetch(request, env, ctx);
    // Recover missing pages without redirecting failed asset or API requests to HTML.
    if (
      response.status === 404 &&
      under(internal, "/aro") &&
      ["GET", "HEAD"].includes(request.method) &&
      (request.headers.get("accept")?.includes("text/html") ||
        !/\.[^/]+$/.test(internal))
    ) {
      url.search = "";
      return redirect(url, "/", 302);
    }
    return withSecurityHeaders(response);
  },
} satisfies ExportedHandler<Env>;
