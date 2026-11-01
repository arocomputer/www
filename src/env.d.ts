/// <reference types="astro/client" />

/** Worker secrets, set with `wrangler secret put`; `wrangler types` generates only the bindings. */
interface Env {
  /** GitHub App webhook secret for the Diffuse hub; absent until the App is registered. */
  DIFFUSE_WEBHOOK_SECRET?: string;
}
