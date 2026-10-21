/**
 * The aro.computer sitemap, prerendered at build time. Every indexable route is
 * listed; /unsubscribe is deliberately absent (noindex, reachable only through
 * a signed email link). Static entries carry the build time as lastmod; writings
 * carry their publication date.
 */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const prerender = true;

const BASE = "https://aro.computer";

/** Serialize one public URL and its publication metadata. */
function url(
  path: string,
  lastmod: Date,
  changefreq: string,
  priority: number,
) {
  return `<url>\n<loc>${BASE}${path}</loc>\n<lastmod>${lastmod.toISOString()}</lastmod>\n<changefreq>${changefreq}</changefreq>\n<priority>${priority}</priority>\n</url>\n`;
}

// /robots is the readable rendering of /robots.txt and is indexable like any
// page; the .txt itself is not a page and stays out.
const routes = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/writings", priority: 0.8, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/font", priority: 0.5, changeFrequency: "monthly" },
  { path: "/robots", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.5, changeFrequency: "monthly" },
];

export const GET: APIRoute = async () => {
  const posts = await getCollection("writings");
  const now = new Date();
  const urls = [
    ...routes.map((r) => url(r.path, now, r.changeFrequency, r.priority)),
    ...posts.map((post) =>
      url(`/writings/${post.id}`, post.data.published, "monthly", 0.7),
    ),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`;
  return new Response(xml, {
    headers: { "content-type": "application/xml" },
  });
};
