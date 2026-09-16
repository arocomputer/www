import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";

import { DocArticle } from "./article";
import { Callout } from "./callout";
import { Pre } from "./pre";
import { publicDocPath, type Doc } from "./data";
import { SAFE_MDX_OPTIONS } from "./mdx-options";

/** Elements a guide may reach for: fenced code blocks and callouts. */
const components = { pre: Pre, Callout };

/**
 * One guide as a page. The docs root and `/e/docs/<slug>` render this same
 * article, so the MDX wiring and the page metadata live here once.
 */
export function Guide({
  entry,
  previous,
  next,
  beforeSections,
}: {
  entry: Doc;
  previous?: Doc;
  next?: Doc;
  beforeSections?: ReactNode;
}) {
  return (
    <DocArticle
      title={entry.title}
      beforeSections={beforeSections}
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

/** The page metadata one guide's front matter supplies. */
export function guideMetadata(entry: Doc): Metadata {
  const title = `${entry.title} / AI Agent Harness`;
  const url = `https://e.intuitum.sh${publicDocPath(entry.route)}`;
  return {
    title,
    description: entry.description,
    alternates: { canonical: url },
    openGraph: { title, description: entry.description, url },
  };
}
