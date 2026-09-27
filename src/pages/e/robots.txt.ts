/** Product crawl rules for e.aro.computer. */
export function GET() {
  return new Response(
    `User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://e.aro.computer/sitemap.xml

`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
