import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HOME_ROUTE, doc, docs, groupDocs, groups, neighbours } from "../data";
import { DocArticle } from "../article";
import { Guide, guideMetadata } from "../guide";

/**
 * One guide, rendered from intuitums/e's `docs/`. The prose, the headings, and
 * the anchors are the repository's; the page adds only the frame, the code
 * blocks, and the previous/next links the index gives it.
 */

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [
    // The docs root renders the home guide, so its own slug is not a page.
    ...docs.filter((entry) => entry.route !== HOME_ROUTE),
    ...groups,
  ].map((entry) => ({ slug: entry.slug }));
}

/** A group's own page: what the sidebar's heading links to. */
function GroupPage({ slug }: { slug: string }) {
  const group = groups.find((entry) => entry.slug === slug);
  const entries = group ? groupDocs(slug) : [];
  if (!group) notFound();
  return (
    <DocArticle
      title={group.title}
      lead={group.description}
      sections={[
        {
          id: "guides",
          title: "Guides",
          content: (
            <ul>
              {entries.map((entry) => (
                <li key={entry.route}>
                  <Link href={entry.route}>{entry.title}</Link> —{" "}
                  {entry.description}
                </li>
              ))}
            </ul>
          ),
        },
      ]}
    />
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = doc(slug);
  if (entry) return guideMetadata(entry);
  const group = groups.find((item) => item.slug === slug);
  if (!group) return {};
  const title = `${group.title} / AI Agent Harness`;
  return {
    title,
    description: group.description,
    alternates: { canonical: `https://e.intuitum.sh/docs/${group.slug}` },
    openGraph: {
      title,
      description: group.description,
      url: `https://e.intuitum.sh/docs/${group.slug}`,
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const entry = doc(slug);
  if (!entry) return <GroupPage slug={slug} />;
  if (entry.route === HOME_ROUTE) notFound();
  const { previous, next } = neighbours(entry.route);
  return <Guide entry={entry} previous={previous} next={next} />;
}
