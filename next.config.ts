import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Writings live on the homepage; preserve incoming links to the former blog.
  async redirects() {
    return [
      // The guides moved into e's `docs/`, which renamed the customization hub
      // into its group. Keep the old URL working.
      {
        source: "/e/docs/customization",
        destination: "/e/docs/customize",
        permanent: true,
      },
      { source: "/blog", destination: "/#writings", permanent: true },
      { source: "/writings", destination: "/#writings", permanent: true },
      {
        source: "/blog/:slug",
        destination: "/writings/:slug",
        permanent: true,
      },
    ];
  },

  // Allow local development assets over the configured LAN and Tailscale hosts.
  allowedDevOrigins: [
    "*.tail4c37a7.ts.net", // This tailnet's MagicDNS hosts
    "*.ts.net", // Other Tailscale hostnames
    "100.64.0.0/10", // Tailscale CGNAT IP range
    "192.168.0.0/16", // common LAN range
  ],
};

export default nextConfig;
