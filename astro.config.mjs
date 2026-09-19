import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

/**
 * One Astro project serves aro.computer and e.aro.computer from one Worker.
 * Pages under `src/pages/e` are e's; `src/worker.ts` maps the product host
 * onto them. Everything prerenders to static assets except the endpoints
 * that mark `prerender = false` (contact, form tokens, unsubscribe, the
 * installer proxy, the changelog).
 */
export default defineConfig({
  site: "https://aro.computer",
  output: "static",
  trailingSlash: "never",
  build: { format: "file" },
  adapter: cloudflare({ imageService: "compile" }),
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
  // Mail clients send one-click unsubscribe (RFC 8058) as a cross-site form
  // POST; Astro's origin check would reject it. The contact API takes JSON
  // with a signed form token, so it does not rely on this check.
  security: { checkOrigin: false },
  devToolbar: { enabled: false },
});
