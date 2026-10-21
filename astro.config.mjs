import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url)).replace(
  /\/$/,
  "",
);

/** Isolate dependency caches and normalize Astro's absolute dev script URLs for Vite. */
const developmentCompatibility = {
  name: "development-compatibility",
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      if (request.url?.startsWith(`${projectRoot}/src/`)) {
        request.url = request.url.slice(projectRoot.length);
      }
      next();
    });
  },
  config(_config, { command, mode }) {
    return {
      cacheDir: fileURLToPath(
        new URL(`./node_modules/.vite/${command}-${mode}/`, import.meta.url),
      ),
    };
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
    plugins: [developmentCompatibility, tailwindcss()],
  },
  // Mail clients send one-click unsubscribe (RFC 8058) as a cross-site form
  // POST; Astro's origin check would reject it. Unsubscribe validates signed tokens.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
});
