import type { Metadata } from "next";
import { Page } from "@/components/page";
import { papers, formatDate } from "@/utils/papers";
import styles from "./paper.module.css";

/** A paper's entry in `papers`, by slug; a missing one is a mistake in the code, not a 404. */
function find(slug: string) {
  const paper = papers.find((p) => p.slug === slug);
  if (!paper) throw new Error(`No paper "${slug}" in utils/papers.tsx`);
  return paper;
}

/** The metadata for a paper's page: its title and summary, as an article. */
export function paperMetadata(slug: string): Metadata {
  const { title, description, published, category } = find(slug);
  return {
    title,
    description,
    alternates: { canonical: `/papers/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: published,
      section: category,
      images: { url: "/opengraph-image.png", width: 1200, height: 630 },
    },
  };
}

/**
 * A paper: its category and date, its title and summary, then its text, in
 * the column, with figures reaching past it. Wrap a paper's page in this and
 * write the text as children: paragraphs, `h2`s, and `Figure`s.
 */
export function Paper({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const { title, description, category, published } = find(slug);
  return (
    <Page back>
      <article className={styles.paper}>
        <header className={styles.header}>
          <p className={styles.label}>
            {category} ·{" "}
            <time dateTime={published}>{formatDate(published)}</time>
          </p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.summary}>{description}</p>
        </header>
        <div className={styles.body}>{children}</div>
      </article>
    </Page>
  );
}
