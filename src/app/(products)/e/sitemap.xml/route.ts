/** Index the product homepage and its public guides on the canonical domain. */
export function GET() {
  const paths = [
    "/",
    "/changelog",
    "/docs",
    "/docs/models",
    "/docs/sessions",
    "/docs/customization",
    "/docs/instructions",
    "/docs/prompts",
    "/docs/skills",
    "/docs/packages",
    "/docs/automation",
    "/legal",
    "/legal/license",
    "/legal/privacy",
    "/legal/terms",
    "/legal/report-vulnerability",
    "/legal/safety",
    "/contact",
  ];
  const urls = paths
    .map((path) => `<url><loc>https://e.intuitum.sh${path}</loc></url>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
