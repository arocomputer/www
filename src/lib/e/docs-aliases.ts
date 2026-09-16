/**
 * e guide paths renamed after publication. Keys and values are the clean
 * product URLs (`/docs/...`); the proxy matches them after stripping `/e`, and
 * `next.config.ts` prefixes `/e` for the preview host. Keeping one map stops
 * the two redirect layers from drifting.
 */
export const DOCS_ALIASES: Record<string, string> = {
  "/docs/customization": "/docs/customize",
  "/docs/prompts": "/docs/prompt-templates",
};
