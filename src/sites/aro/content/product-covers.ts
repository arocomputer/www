/** Banner sources and transforms shared by the destination and advance/click-time preparation. */
import diffuse from "@/sites/aro/assets/diffuse/banner-citron-lockup.webp";
import e from "@/sites/aro/assets/e/banner-cobalt.webp";

export const productCovers = { "/diffuse": diffuse, "/e": e };
export const coverOptions = {
  // Match the minimum 540px cover at 1×, 2×, and 3× without reducing sharpness.
  widths: [540, 768, 1080, 1440, 1620, 2172],
  sizes: "max(540px, calc(100vw - 128px))",
  format: "webp" as const,
  quality: 85,
};
