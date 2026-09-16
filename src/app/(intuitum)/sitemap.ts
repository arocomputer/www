import type { MetadataRoute } from "next";
import { posts } from "@/app/(intuitum)/writings/posts";

// robots.txt hardcodes the production host, so this falls back to the same one
// rather than emitting localhost URLs into a sitemap during a preview build.
const BASE = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://intuitum.sh"
).replace(/\/$/, "");

// Every indexable route. /unsubscribe is deliberately absent — it sends
// `noindex` and only exists behind a signed token in an email, so listing it
// would advertise a page nobody can usefully reach. Writing slugs come from
// writings/posts.ts; /writings is their public index.
const routes: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/writings", priority: 0.8, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  { path: "/legal", priority: 0.5, changeFrequency: "monthly" },
  { path: "/security", priority: 0.6, changeFrequency: "monthly" },
  { path: "/report-vulnerability", priority: 0.6, changeFrequency: "monthly" },
  // The readable rendering of /robots.txt. The .txt itself doesn't belong in a
  // sitemap — it isn't a page — but the page around it is indexable like any
  // other. Deliberately not linked from the footer: this and /llms.txt are how
  // it's found, which reaches crawlers without spending a slot in the colophon.
  { path: "/robots", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/acceptable-use", priority: 0.3, changeFrequency: "yearly" },
  { path: "/dpa", priority: 0.3, changeFrequency: "yearly" },
  { path: "/subprocessors", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const staticEntries = routes.map(({ path, priority, changeFrequency }) => ({
    url: `${BASE}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
  const postEntries = posts.map((post) => ({
    url: `${BASE}/writings/${post.slug}`,
    lastModified: new Date(post.dateISO),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...staticEntries, ...postEntries];
}
