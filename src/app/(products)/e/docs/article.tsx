import Link from "next/link";
import type { ReactNode } from "react";
import { OnThisPage } from "./on-this-page";

type Section = { id: string; title: string; content: ReactNode };
type Props = {
  title: string;
  lead: string;
  sections: Section[];
  next?: { href: string; title: string };
  previous?: { href: string; title: string };
};

/** Render each heading once and derive its in-page navigation from the same sections. */
export function DocArticle({ title, lead, sections, next, previous }: Props) {
  return (
    <>
      <main id="main" className="e-doc-article" data-pagefind-body>
        <header className="e-doc-title">
          <h1>{title}</h1>
          <p>{lead}</p>
        </header>
        <div className="e-mobile-toc" data-pagefind-ignore>
          <details>
            <summary>On this page</summary>
            <nav aria-label="Page sections">
              {sections.map(({ id, title }) => (
                <a href={"#" + id} key={id}>
                  {title}
                </a>
              ))}
            </nav>
          </details>
        </div>
        {sections.map(({ id, title, content }) => (
          <section className="e-doc-section" key={id} aria-labelledby={id}>
            <h2 id={id}>{title}</h2>
            {content}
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
      <OnThisPage sections={sections.map(({ id, title }) => ({ id, title }))} />
    </>
  );
}
