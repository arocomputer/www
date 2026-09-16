import Link from "next/link";
import type { ReactNode } from "react";
import { OnThisPage } from "./on-this-page";

type Subsection = { id: string; title: string; content: ReactNode };
type Section = Subsection & { subsections?: Subsection[] };
type Props = {
  title: string;
  /** A paragraph, or content when the guide's introduction needs an element. */
  lead: ReactNode;
  /** Shown between the introduction and the first section, above the prose. */
  beforeSections?: ReactNode;
  sections: Section[];
  next?: { href: string; title: string };
  previous?: { href: string; title: string };
};

/** Render each heading once and derive its in-page navigation from the same sections. */
export function DocArticle({
  title,
  lead,
  beforeSections,
  sections,
  next,
  previous,
}: Props) {
  const headings = sections.flatMap(({ id, title, subsections }) => [
    { id, title, depth: 2 },
    ...(subsections ?? []).map(({ id, title }) => ({ id, title, depth: 3 })),
  ]);
  return (
    <>
      <main id="main" className="e-doc-article" data-pagefind-body>
        <header className="e-doc-title">
          <h1>{title}</h1>
          {typeof lead === "string" ? (
            <p>{lead}</p>
          ) : (
            <div className="e-doc-lead">{lead}</div>
          )}
        </header>
        <div className="e-mobile-toc" data-pagefind-ignore>
          <details>
            <summary>On this page</summary>
            <nav aria-label="Page sections">
              {headings.map(({ id, title, depth }) => (
                <a href={"#" + id} key={id} data-depth={depth}>
                  {title}
                </a>
              ))}
            </nav>
          </details>
        </div>
        {beforeSections}
        {sections.map(({ id, title, content, subsections }) => (
          <section className="e-doc-section" key={id} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            {content}
            {subsections?.map(({ id, title, content }) => (
              <section
                className="e-doc-subsection"
                key={id}
                aria-labelledby={id}
              >
                <h3 id={id}>{title}</h3>
                {content}
              </section>
            ))}
          </section>
        ))}
        {(next || previous) && (
          <nav
            className="e-doc-next"
            aria-label="Page navigation"
            data-pagefind-ignore
          >
            {previous && (
              <Link
                rel="prev"
                href={`${previous.href}#top`}
                aria-label={`Previous: ${previous.title}`}
              >
                Previous
              </Link>
            )}
            {next && (
              <Link
                rel="next"
                href={`${next.href}#top`}
                aria-label={`Next: ${next.title}`}
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </main>
      <OnThisPage sections={headings} />
    </>
  );
}
