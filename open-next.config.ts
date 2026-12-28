/**
 * OpenNext's Cloudflare adapter settings. Pages Next.js prerendered are served
 * from the Worker's own static files rather than rendered again on every
 * request. They're named for their build, so each deploy brings its own, and
 * nothing is written after the build: `populateCache local`, in the build and
 * preview scripts, puts them there. Nothing here is revalidated.
 *
 * OpenNext builds Next.js with `bun run build` unless told otherwise,
 * but our `build` script runs OpenNext itself, so that default recurses until
 * the machine runs out of memory. Build Next.js directly instead.
 */
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import assets from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

const config = defineCloudflareConfig({
  // blob's fetches ask to be kept too. The files can't be written, and saying
  // so would log an error on every read from GitHub, so writes are dropped.
  incrementalCache: Object.assign(assets, {
    set: async () => {},
    delete: async () => {},
  }),
});
config.buildCommand = "bunx next build";

export default config;
