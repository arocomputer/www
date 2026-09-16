import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";

import { DocArticle } from "../article";
import { Callout } from "../callout";
import { Pre } from "../pre";
import {
  doc,
  docs,
  groupDocs,
  groups,
  neighbours,
  publicDocPath,
} from "../data";
import { SAFE_MDX_OPTIONS } from "../mdx-options";

/**
 * One guide, rendered from intuitums/e's `docs/`. The prose, the headings, and
 * the anchors are the repository's; the page adds only the frame, the code
 * blocks, and the previous/next links the index gives it.
 */

type Props = { params: Promise<{ slug: string }> };

/** Elements a guide may reach for: fenced code blocks and callouts. */
const components = { pre: Pre, Callout };

export function generateStaticParams() {
  return [...docs, ...groups].map((entry) => ({ slug: entry.slug }));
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
  const group = groups.find((item) => item.slug === slug);
  if (!entry && group) {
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
  if (!entry) return {};
  const title = `${entry.title} / AI Agent Harness`;
  const url = `https://e.intuitum.sh${publicDocPath(entry.route)}`;
  return {
    title,
    description: entry.description,
    alternates: { canonical: url },
    openGraph: { title, description: entry.description, url },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const entry = doc(slug);
  if (!entry) {
    return <GroupPage slug={slug} />;
  }
  const { previous, next } = neighbours(entry.route);
  return (
    <DocArticle
      title={entry.title}
      lead={
        <MDXRemote
          source={entry.lead || entry.description}
          components={components}
          options={SAFE_MDX_OPTIONS}
        />
      }
      sections={entry.sections.map((section) => ({
        id: section.id,
        title: section.title,
        content: (
          <MDXRemote
            source={section.body}
            components={components}
            options={SAFE_MDX_OPTIONS}
          />
        ),
        subsections: section.subsections.map((sub) => ({
          id: sub.id,
          title: sub.title,
          content: (
            <MDXRemote
              source={sub.body}
              components={components}
              options={SAFE_MDX_OPTIONS}
            />
          ),
        })),
      }))}
      previous={previous && { href: previous.route, title: previous.title }}
      next={next && { href: next.route, title: next.title }}
    />
  );
}
