/**
 * Aro's papers, newest first. Each has its own folder under app/papers/ named
 * for its slug; add it here too, so the homepage, the index, and the sitemap
 * list it. `published` is the date it first went out (YYYY-MM-DD); keep it when
 * a paper moves or is redesigned.
 */
export type Paper = {
  slug: string;
  title: string;
  description: string;
  category: string;
  published: string;
};

export const papers: Paper[] = [
  {
    slug: "when-a-save-is-really-saved",
    title: "When a save is really saved",
    description:
      "Writing a file, replacing it, and making it durable are three different jobs.",
    category: "Engineering",
    published: "2026-10-19",
  },
];

/** A paper's date as people read it: "October 19, 2026", or "Oct 19, 2026" short. */
export function formatDate(date: string, month: "long" | "short" = "long") {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The papers as rows for `Rows`: title, summary, and date. */
export const paperRows = papers.map((paper) => ({
  name: paper.title,
  description: paper.description,
  href: `/papers/${paper.slug}`,
  meta: (
    <time dateTime={paper.published}>
      {formatDate(paper.published, "short")}
    </time>
  ),
}));
