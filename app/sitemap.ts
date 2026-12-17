import type { MetadataRoute } from "next";
import { PAGES, SITE_URL } from "@/utils/site";

/** Every public page, from `PAGES` in `utils/site.ts`. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(PAGES).map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
  }));
}
