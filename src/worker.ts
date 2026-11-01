/** Serve Aro, its API hostname, and redirects from product subdomains. */
import astro from "@astrojs/cloudflare/entrypoints/server";
import { diffuseResponse } from "./server/diffuse";
import { preferredLanguage } from "./lib/language";
import { homePath } from "./content/languages";
import { ARO_POLICY_ANCHORS } from "./lib/redirects";

/** Product hosts are redirects only; retired e links lead to the current catalog. */
const PRODUCT_REDIRECTS = new Map([
  ["diffuse.aro.computer", "/diffuse"],
  ["e.aro.computer", "/products"],
  ["wove.aro.computer", "/wove"],
  ["diffuse.localhost", "/diffuse"],
  ["e.localhost", "/products"],
  ["wove.localhost", "/wove"],
]);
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

/** Retired Aro paths, keyed by public path. */
const ARO_REDIRECTS: Record<string, string> = {
  "/aft": "https://github.com/fschrhunt/aft",
  "/tap": "https://github.com/arocomputer/tap",
  "/search": "https://github.com/arocomputer/search",
  "/apple-icon.png": "/touch.png",
  "/opengraph-image.png": "/social.png",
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

/**
 * Redirect to a maintained path or external resource, retaining the query before any anchor.
 * Leading slashes and backslashes collapse to one, so a request path such as `//evil.com`
 * stays on this origin instead of resolving as a protocol-relative URL.
 */
function redirect(url: URL, pathname: string, status = 308): Response {
  const target = new URL(pathname.replace(/^[/\\]+/, "/"), url);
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

/** Whether a URL belongs to a path namespace, including its exact root. */
function under(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** The Astro endpoint behind the API host's `/unsubscribe`; it has no public path of its own. */
const UNSUBSCRIBE_ENDPOINT = "/api/unsubscribe";

/** Headers every API response carries, applied once by `apiResponse`. */
const API_HEADERS = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

/**
 * Serve API requests without exposing site pages, assets, or HTML fallback redirects:
 * the JSON identity, the host's robots policy, the Diffuse hub, one-click unsubscribe
 * through its Astro endpoint, and a JSON 404 for everything else. Every answer gets
 * the API and security headers, and HEAD answers drop their body.
 */
async function apiResponse(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const response = await apiRoute(request, env, ctx);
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
async function apiRoute(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const read = ["GET", "HEAD"].includes(request.method);
  if (url.pathname === "/robots.txt" && read) {
    return new Response("User-agent: *\nDisallow: /\n", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  if (under(url.pathname, "/diffuse"))
    return diffuseResponse(request, env.DIFFUSE_WEBHOOK_SECRET);
  if (url.pathname === "/unsubscribe") {
    url.pathname = UNSUBSCRIBE_ENDPOINT;
    return astro.fetch(new Request(url, request), env, ctx);
  }
  const root = url.pathname === "/" && read;
  return Response.json(root ? { name: "Aro API" } : { error: "Not found" }, {
    status: root ? 200 : 404,
  });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const host = request.headers.get("host")?.split(":")[0].toLowerCase();
    if (host && API_HOSTS.has(host)) return apiResponse(request, env, ctx);
    const canonicalHost = host && HOST_REDIRECTS.get(host);
    if (canonicalHost) return redirectHost(url, canonicalHost);
    const productPath = host && PRODUCT_REDIRECTS.get(host);
    if (productPath) {
      url.pathname = productPath;
      const local = host!.endsWith(".localhost");
      return redirectHost(url, local ? "localhost" : "aro.computer", local);
    }
    if (under(url.pathname, "/e") || under(url.pathname, "/aro/e"))
      return redirect(url, "/products");
    if (url.pathname.length > 1 && url.pathname.endsWith("/"))
      return redirect(url, url.pathname.replace(/\/+$/, ""));

    // Preserve bookmarks from the old internal site prefix, without rewriting live requests.
    if (under(url.pathname, "/aro"))
      return redirect(url, url.pathname.slice(4) || "/");
    const anchor = ARO_POLICY_ANCHORS[url.pathname];
    if (anchor !== undefined)
      return redirect(url, `/privacy${anchor ? `#${anchor}` : ""}`);
    const retired = ARO_REDIRECTS[url.pathname];
    if (retired) return redirect(url, retired);
    if (url.pathname.startsWith("/blog/"))
      return redirect(url, `/writings/${url.pathname.slice(6)}`);

    // Negotiate only the entry URL; explicit translations keep their identity.
    const homepage =
      url.pathname === "/" && ["GET", "HEAD"].includes(request.method);
    if (homepage && url.searchParams.get("lang") !== "en") {
      const locale = preferredLanguage(request.headers.get("Accept-Language"));
      if (locale !== "en") {
        return withSecurityHeaders(
          new Response(null, {
            status: 302,
            headers: {
              Location: homePath(locale) + url.search,
              "Cache-Control": "private, no-store",
              Vary: "Accept-Language",
            },
          }),
        );
      }
    }
    // The site has no /api namespace: its one Astro endpoint there belongs to the API host.
    const response = withSecurityHeaders(
      under(url.pathname, "/api")
        ? new Response(null, { status: 404 })
        : await astro.fetch(request, env, ctx),
    );
    // English entry responses also vary: never reuse one visitor's decision for another.
    if (homepage) {
      response.headers.set("Cache-Control", "private, no-store");
      response.headers.append("Vary", "Accept-Language");
    }
    // Recover missing pages without redirecting failed asset requests to HTML.
    if (
      response.status === 404 &&
      !under(url.pathname, "/_astro") &&
      url.pathname !== "/_image" &&
      ["GET", "HEAD"].includes(request.method) &&
      (request.headers.get("accept")?.includes("text/html") ||
        !/\.[^/]+$/.test(url.pathname))
    ) {
      url.search = "";
      return redirect(url, "/", 302);
    }
    return response;
  },
} satisfies ExportedHandler<Env>;
