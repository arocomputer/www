/** Banner sources and transforms shared by the destination and advance/click-time preparation. */
import diffuse from "@/assets/diffuse/banner.webp";
import ask from "@/assets/ask/banner.webp";
import search from "@/assets/search/banner.webp";
import tap from "@/assets/tap/banner.webp";
import aft from "@/assets/aft/banner.webp";

export const productCovers = {
  "/ask": ask,
  "/diffuse": diffuse,
  "/search": search,
  "/tap": tap,
  "/aft": aft,
};
export const coverOptions = {
  // Match the minimum 540px cover at 1×, 2×, and 3× without reducing sharpness.
  widths: [540, 768, 1080, 1440, 1620, 2172],
  sizes: "max(540px, calc(100vw - 128px))",
  format: "webp" as const,
  quality: 85,
};
