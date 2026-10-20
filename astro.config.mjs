import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/** Paths Vite and the shared endpoints own. */
const INTERNAL_PREFIXES = [
  "/api",
  "/_astro",
  "/_image",
  "/@vite",
  "/@id",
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

/** Give Vite the Worker's Aro prefix for pages and public files. */
const aroDevRoutes = {
  name: "aro-dev-routes",
  // Build/sync validation must not replace dependencies used by a running dev Worker.
  config(_config, { command, mode }) {
    return {
      cacheDir: fileURLToPath(
        new URL(
          `./node_modules/.vite/aro-${command}-${mode}/`,
          import.meta.url,
        ),
      ),
    };
  },
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      if (!request.url) return next();
      const requestUrl = new URL(request.url, "http://localhost");
      if (requestUrl.pathname.startsWith(`${PROJECT_ROOT}/`)) {
        request.url = `${requestUrl.pathname.slice(PROJECT_ROOT.length)}${requestUrl.search}`;
        return next();
      }
      if (under(requestUrl.pathname, INTERNAL_PREFIXES)) return next();
      if (under(requestUrl.pathname, ["/aro"])) return next();
      if (requestUrl.pathname.startsWith("/e/")) {
        response.statusCode = 308;
        response.setHeader("location", `/e${requestUrl.search}`);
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

/** Aro prerenders pages; endpoints opting out run in the host-routing Worker. */
export default defineConfig({
  site: "https://aro.computer",
  output: "static",
  trailingSlash: "never",
  server: { port: 4321, strictPort: true },
  build: { format: "file" },
  adapter: cloudflare({ imageService: "compile" }),
  integrations: [mdx()],
  vite: {
    plugins: [aroDevRoutes, tailwindcss()],
  },
  // Mail clients send one-click unsubscribe (RFC 8058) as a cross-site form
  // POST; Astro's origin check would reject it. Unsubscribe validates signed tokens.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
});
