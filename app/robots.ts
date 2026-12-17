import type { MetadataRoute } from "next";
import { SITE_URL } from "@/utils/site";

/** Crawlers may read everything but the unsubscribe page. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/unsubscribe" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
