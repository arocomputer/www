/** A build-time map for assistants, sharing the live product catalog and published writings. */
import { languages, locales, homePath } from "@/content/languages";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { products } from "@/content/products";
import { siteUrl, siteDescription } from "@/lib/site";

export const GET: APIRoute = async () => {
  const posts = (await getCollection("writings")).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  );
  return new Response(
    `# Aro

> ${siteDescription}

Aro has one website at ${siteUrl}. Active product subdomains redirect to product pages on this site. Retired product links lead to the current software catalog. Product documentation lives in each product's repository.

## Company

- [Home](${siteUrl}/): about Aro and building in the open.
- [Software](${siteUrl}/products): the current product catalog.
- [Contact](mailto:contact@aro.computer): email the team.

## Languages

${locales.map((locale) => `- [${languages[locale].name}](${siteUrl}${homePath(locale)}): company homepage.`).join("\n")}

Product pages, writings, and the privacy policy are currently in English.

## Products

${products.map((product) => `- [${product.name}](${new URL(product.href, siteUrl).href}): ${product.description}`).join("\n")}

Local product pages are readable but currently request no search indexing. Ask and Diffuse have local product pages with repository links. Search, Tap, and Aft link directly to their repositories. Wove's gallery link goes to its external site; ${siteUrl}/wove is a placeholder.

## Writings

- [Writings](${siteUrl}/writings): engineering, research, and updates from Aro.
${posts.map((post) => `- [${post.data.title}](${siteUrl}/writings/${post.id}): ${post.data.description} Published ${post.data.published.toISOString().slice(0, 10)}.`).join("\n")}
- [RSS](${siteUrl}/rss.xml): writing summaries and publication dates.

## Privacy and security

- [Privacy](${siteUrl}/privacy): data practices and privacy rights.
- [Security](${siteUrl}/privacy#security): security practices.
- [Report a vulnerability](mailto:security@aro.computer): report issues privately.
- [security.txt](${siteUrl}/.well-known/security.txt): the security contact in RFC 9116 format.

## Discovery

- [robots.txt](${siteUrl}/robots.txt): crawl policy.
- [Robots](${siteUrl}/robots): the same policy rendered for people.
- [Sitemap](${siteUrl}/sitemap.xml): canonical, indexable pages.
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
