import {
  CLIENTS,
  inline,
  KINDS,
  label,
  number,
  type Part,
  type Release,
} from "../changelog/releases.ts";

/** Escape text once per layer. RSS descriptions carry HTML inside XML. */
function escape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function html(parts: Part[]): string {
  return parts
    .map(({ text, code, href, parts: inside }) => {
      if (code) return `<code>${escape(text)}</code>`;
      if (!inside) return escape(text);
      return href
        ? `<a href="${escape(href)}">${html(inside)}</a>`
        : `<strong>${html(inside)}</strong>`;
    })
    .join("");
}

/** Corrections keep the same permalink and GUID. */
export function rss({
  name,
  url,
  feed,
  releases,
}: {
  name: string;
  url: string;
  feed: string;
  releases: Release[];
}) {
  const items = releases
    .map(({ version, client, date, title, summary, highlights, changes }) => {
      const lang = CLIENTS.find((c) => c.client === client);
      const named = [name, lang?.label, number(version)].filter(Boolean);
      const link = escape(url + "#" + version);
      const body = KINDS.map(({ kind, label }) => {
        const entries = changes
          .filter((c) => c.kind === kind)
          .map((c) => `<li>${html(inline(c.text))}</li>`)
          .join("");
        return entries ? `<h3>${label}</h3><ul>${entries}</ul>` : "";
      }).join("");
      const intro =
        (summary ? `<p>${html(inline(summary))}</p>` : "") +
        highlights
          .map(
            ({ title, text }) =>
              `<h3>${html(inline(title))}</h3><p>${html(inline(text))}</p>`,
          )
          .join("");
      return `<item>
<title>${escape(named.join(" ") + " — " + label(title))}</title>
<link>${link}</link>
<guid isPermaLink="true">${link}</guid>
<pubDate>${new Date(date).toUTCString()}</pubDate>
<description>${escape(intro + body)}</description>
</item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(name)} changelog</title>
<link>${escape(url)}</link>
<atom:link href="${escape(feed)}" rel="self" type="application/rss+xml"/>
<description>Release notes for ${escape(name)}.</description>
<language>en</language>
${items}
</channel>
</rss>`;
}
