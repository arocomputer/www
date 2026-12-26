import type { MetadataRoute } from "next";

/**
 * The web app manifest, so Android gives Aro's installed shortcut a real icon
 * instead of scaling up the 32px favicon. The two icons are renders of
 * `app/assets/block/favicon.svg` (rsvg-convert); render them again if it changes.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aro",
    short_name: "Aro",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f5f7",
    theme_color: "#f5f5f7",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
