/** Banner sources and transforms shared by the destination and advance/click-time preparation. */
import diffuse from "@/sites/aro/assets/diffuse/banner-citron-lockup.webp";
import e from "@/sites/aro/assets/e/banner-cobalt.webp";

export const productCovers = { "/diffuse": diffuse, "/e": e };
export const coverOptions = {
  widths: [768, 1440, 2172],
  sizes: "max(540px, calc(100vw - 128px))",
  format: "webp" as const,
  quality: 85,
};
