import type { NextConfig } from "next";

/**
 * Next.js settings. The site runs on Cloudflare Workers through OpenNext, so it
 * uses no Node-only features. The unsubscribe page shows a signed token, so it
 * must never leak through a referrer or a cache.
 */
const config: NextConfig = {
  poweredByHeader: false,
  // Bundle guides as strings. The Worker has no checkout to read at runtime.
  turbopack: { rules: { "*.md": { type: "text" } } },
  // The dev-tools badge sits over the page on a phone; errors still show.
  devIndicators: false,
  // Let `next dev` be opened from another device by its Tailscale name
  // (machine.tailnet.ts.net); dev only. `*` matches a single label.
  allowedDevOrigins: ["*.*.ts.net"],
  // Stop `next dev` from appending its own agent rules to AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async headers() {
    return [
      {
        source: "/unsubscribe",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default config;
