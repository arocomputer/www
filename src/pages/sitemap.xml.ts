/** List canonical, indexable pages; only writings with maintained dates carry lastmod. */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { locales, homePath, manifestoPath } from "@/content/languages";
import { siteUrl, escapeXml } from "@/lib/site";

/** Serialize one canonical URL without inventing a modification date. */
function entry(path: string, modified?: Date, alternates = ""): string {
  return `<url><loc>${escapeXml(`${siteUrl}${path}`)}</loc>${alternates}${modified ? `<lastmod>${modified.toISOString()}</lastmod>` : ""}</url>`;
}

export const GET: APIRoute = async () => {
  const posts = await getCollection("writings");
  const homeAlternates = [
    ...locales.map((locale) => ({ locale, path: homePath(locale) })),
    { locale: "x-default", path: "/" },
  ]
    .map(
      ({ locale, path }) =>
        `<xhtml:link rel="alternate" hreflang="${locale}" href="${siteUrl}${path}" />`,
    )
    .join("");
  const urls = [
    ...locales.map((locale) =>
      entry(homePath(locale), undefined, homeAlternates),
    ),
    ...locales.map((locale) => entry(manifestoPath(locale))),
    ...["/writings", "/products", "/font", "/robots", "/privacy"].map((path) =>
      entry(path),
    ),
    ...posts.map((post) =>
      entry(`/writings/${post.id}`, post.data.updated ?? post.data.published),
    ),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  );
};
