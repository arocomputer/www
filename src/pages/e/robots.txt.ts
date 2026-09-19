/** Product crawl rules and a commented rendering of e's three-bar logo. */
export function GET() {
  return new Response(
    `User-agent: *
Allow: /
Disallow: /api/

Sitemap: https://e.aro.computer/sitemap.xml

# e
#
#       @@@@@@@@@@@@@@@@@@
#       @@@@@@@@@@@@@@@@@@
#       @@@@@@@@@@@@@@@@@@
#
#
#
# @@@@@@@@@@@@@@@@@@
# @@@@@@@@@@@@@@@@@@
# @@@@@@@@@@@@@@@@@@
#
#
#
#       @@@@@@@@@@@@@@@@@@
#       @@@@@@@@@@@@@@@@@@
#       @@@@@@@@@@@@@@@@@@
#
`,
    { headers: { "Content-Type": "text/plain" } },
  );
}
