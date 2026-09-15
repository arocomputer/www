/** Product crawlers receive a sitemap for e, independent of the lab's routes. */
export function GET() {
  return new Response(
    "User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://e.intuitum.sh/sitemap.xml\n",
    { headers: { "Content-Type": "text/plain" } },
  );
}
