import {
  CLIENTS,
  inline,
  KINDS,
  label,
  number,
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

function html(text: string) {
  return inline(text)
    .map((part) => {
      const value = escape(part.text);
      if (part.href) return `<a href="${escape(part.href)}">${value}</a>`;
      return part.code ? `<code>${value}</code>` : value;
    })
    .join("");
}

/** Publish dated releases only. Corrections keep the same permalink and GUID. */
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
    .map(({ version, client, date, title, summary, changes }) => {
      if (!date) return "";
      const lang = CLIENTS.find((c) => c.client === client);
      const named = [name, lang?.label, number(version)].filter(Boolean);
      const link = escape(url + "#" + version);
      const body = KINDS.map(({ kind, label }) => {
        const entries = changes
          .filter((c) => c.kind === kind)
          .map((c) => `<li>${html(c.text)}</li>`)
          .join("");
        return entries ? `<h3>${label}</h3><ul>${entries}</ul>` : "";
      }).join("");
      const intro = summary ? `<p>${html(summary)}</p>` : "";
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
