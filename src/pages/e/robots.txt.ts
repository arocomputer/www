/** Product crawl rules for the `/e` site. */
export function GET() {
  return new Response(
    `User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://aro.computer/e/sitemap.xml

`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
