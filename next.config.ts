import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the dev server (HMR websocket, client chunks) to be reached from
  // non-localhost origins — e.g. a phone hitting it over Tailscale/LAN. Without
  // this, Next 15+/16 blocks cross-origin dev requests, so the page HTML loads
  // but client components never hydrate (the particle canvas stays blank).
  // Dev-only; ignored in production builds.
  allowedDevOrigins: [
    "*.ts.net", // Tailscale MagicDNS hostnames (e.g. mac.tail4c37a7.ts.net)
    "100.64.0.0/10", // Tailscale CGNAT IP range
    "192.168.0.0/16", // common LAN range
  ],
};

export default nextConfig;
