/** Worker secrets, set with `wrangler secret put`; `wrangler types` generates only the bindings. */
interface Env {
  /** GitHub App webhook secret for the Diffuse hub; absent until the App is registered. */
  DIFFUSE_WEBHOOK_SECRET?: string;
}

/** Markdown imports are their text (the Turbopack rule in next.config.ts). */
declare module "*.md" {
  const text: string;
  export default text;
}
