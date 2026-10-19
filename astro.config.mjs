import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/** Paths Vite and the shared endpoints own on either host. */
const INTERNAL_PREFIXES = [
  "/api",
  "/_astro",
  "/@vite",
  "/@id",
  "/@fs",
  "/@react-refresh",
  "/node_modules",
  "/src",
];
/** Astro asks for a page's own `<script>` by absolute path; Vite wants it relative to the root. */
const PROJECT_ROOT = fileURLToPath(new URL(".", import.meta.url)).replace(
  /\/$/,
  "",
);
const ARO_PUBLIC_PATHS = new Set([
  "/.well-known/security.txt",
  "/apple-icon.png",
  "/favicon.ico",
  "/icon.svg",
  "/llms.txt",
  "/lockup.svg",
  "/opengraph-image.png",
  "/robots.txt",
  "/wordmark.svg",
]);

const E_PUBLIC_PATHS = new Set(["/e/icon.svg", "/e/.well-known/security.txt"]);
const CONTENT_TYPES = {
  ico: "image/x-icon",
  png: "image/png",
  svg: "image/svg+xml",
  txt: "text/plain; charset=utf-8",
};

/** Answer with one file from `public/`, which Vite does not serve under the site prefixes. */
async function servePublic(file, response, next) {
  try {
    const body = await readFile(new URL(`./public/${file}`, import.meta.url));
    response.statusCode = 200;
    response.setHeader(
      "content-type",
      CONTENT_TYPES[file.split(".").at(-1)] ?? "application/octet-stream",
    );
    response.end(body);
  } catch (error) {
    next(error);
  }
}

/** Whether a path lives under one of the given prefixes. */
function under(pathname, prefixes) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Give Vite the Worker's Aro prefix while serving pages and public files. e
 * stays at its internal `/e` path in development rather than a second host.
 */
const aroDevRoutes = {
  name: "aro-dev-routes",
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      if (!request.url) return next();
      const requestUrl = new URL(request.url, "http://localhost");
      if (requestUrl.pathname.startsWith(`${PROJECT_ROOT}/`)) {
        request.url = `${requestUrl.pathname.slice(PROJECT_ROOT.length)}${requestUrl.search}`;
        return next();
      }
      if (under(requestUrl.pathname, INTERNAL_PREFIXES)) return next();
      if (E_PUBLIC_PATHS.has(requestUrl.pathname))
        return servePublic(requestUrl.pathname.slice(1), response, next);
      if (under(requestUrl.pathname, ["/aro", "/e"])) return next();
      // e links by its public paths (`/docs`); a link followed from an e page
      // stays in e's tree.
      const from = request.headers.referer && new URL(request.headers.referer);
      if (
        from &&
        from.host === request.headers.host &&
        under(from.pathname, ["/e"])
      ) {
        response.statusCode = 307;
        response.setHeader(
          "location",
          `/e${requestUrl.pathname === "/" ? "" : requestUrl.pathname}${requestUrl.search}`,
        );
        response.end();
        return;
      }

      if (ARO_PUBLIC_PATHS.has(requestUrl.pathname))
        return servePublic(`aro${requestUrl.pathname}`, response, next);

      request.url = `/aro${requestUrl.pathname === "/" ? "" : requestUrl.pathname}${requestUrl.search}`;
      next();
    });
  },
};

/**
 * One Astro project serves Aro and e from one Worker.
 * Each site has a named tree under `src/pages`; `src/worker.ts` maps public
 * hosts onto those internal prefixes. Everything prerenders to static assets
 * except endpoints that mark `prerender = false`.
 */
export default defineConfig({
  site: "https://aro.computer",
  output: "static",
  trailingSlash: "never",
  server: { port: 4321, strictPort: true },
  build: { format: "file" },
  adapter: cloudflare({ imageService: "compile" }),
  integrations: [react()],
  vite: {
    plugins: [aroDevRoutes, tailwindcss()],
    // Pre-bundle the server's React and the docs' Markdown stack at startup.
    // Found lazily, Vite re-bundles mid-session and the server renders with
    // two copies of React, so every hook fails ("Invalid hook call").
    ssr: {
      optimizeDeps: {
        include: [
          "react",
          "react/jsx-runtime",
          "react/jsx-dev-runtime",
          "react-dom/server.edge",
          "hast-util-to-text",
          "rehype-highlight",
          "rehype-stringify",
          "remark-gfm",
          "remark-parse",
          "remark-rehype",
          "unified",
          "unist-util-visit",
        ],
      },
    },
  },
  // Mail clients send one-click unsubscribe (RFC 8058) as a cross-site form
  // POST; Astro's origin check would reject it. The contact API takes JSON
  // with a signed form token, so it does not rely on this check.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
});
