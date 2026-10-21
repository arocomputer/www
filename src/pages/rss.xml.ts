/** A stable RSS feed of writing summaries, generated from the published MDX collection. */
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { siteUrl, escapeXml } from "@/lib/site";

export const GET: APIRoute = async () => {
  const posts = (await getCollection("writings")).sort(
    (a, b) => b.data.published.valueOf() - a.data.published.valueOf(),
  );
  const items = posts.map((post) => {
    const url = escapeXml(`${siteUrl}/writings/${post.id}`);
    return `<item><title>${escapeXml(post.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${escapeXml(post.data.description)}</description><category>${escapeXml(post.data.category)}</category><pubDate>${post.data.published.toUTCString()}</pubDate></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Aro writings</title><link>${siteUrl}/writings</link><description>Engineering, research, and updates from Aro.</description><language>en</language>
<atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${items.join("\n")}
</channel></rss>\n`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
};
