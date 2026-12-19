/**
 * OpenNext's Cloudflare adapter settings: the defaults, with no incremental
 * cache. OpenNext builds Next.js with `bun run build` unless told otherwise,
 * but our `build` script runs OpenNext itself, so that default recurses until
 * the machine runs out of memory. Build Next.js directly instead.
 */
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

const config = defineCloudflareConfig();
config.buildCommand = "bunx next build";

export default config;
