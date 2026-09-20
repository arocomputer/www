import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const INTERNAL_PREFIXES = [
  "/aro",
  "/aero",
  "/e",
  "/api",
  "/_astro",
  "/@vite",
  "/@fs",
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

/** Give Vite the Worker's Aro prefix while serving pages and public files. */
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
      if (
        INTERNAL_PREFIXES.some(
          (prefix) =>
            requestUrl.pathname === prefix ||
            requestUrl.pathname.startsWith(`${prefix}/`),
        )
      )
        return next();

      if (ARO_PUBLIC_PATHS.has(requestUrl.pathname)) {
        try {
          const body = await readFile(
            new URL(`./public/aro${requestUrl.pathname}`, import.meta.url),
          );
          const extension = requestUrl.pathname.split(".").at(-1);
          const contentTypes = {
            ico: "image/x-icon",
            png: "image/png",
            svg: "image/svg+xml",
            txt: "text/plain; charset=utf-8",
          };
          response.statusCode = 200;
          response.setHeader(
            "content-type",
            contentTypes[extension] ?? "application/octet-stream",
          );
          response.end(body);
          return;
        } catch (error) {
          next(error);
          return;
        }
      }

      request.url = `/aro${requestUrl.pathname === "/" ? "" : requestUrl.pathname}${requestUrl.search}`;
      next();
    });
  },
};

/**
 * One Astro project serves Aro and its product subdomains from one Worker.
 * Each site has a named tree under `src/pages`; `src/worker.ts` maps public
 * hosts onto those internal prefixes. Everything prerenders to static assets
 * except endpoints that mark `prerender = false`.
 */
export default defineConfig({
  site: "https://aro.computer",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  adapter: cloudflare({ imageService: "compile" }),
  integrations: [react()],
  vite: { plugins: [aroDevRoutes, tailwindcss()] },
  // Mail clients send one-click unsubscribe (RFC 8058) as a cross-site form
  // POST; Astro's origin check would reject it. The contact API takes JSON
  // with a signed form token, so it does not rely on this check.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
});
