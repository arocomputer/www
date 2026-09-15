import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  lead: string;
  sections: { id: string; title: string; content: ReactNode }[];
};

/** A narrow legal reading column with section anchors and a return to the directory. */
export function LegalArticle({ title, lead, sections }: Props) {
  return (
    <article className="e-legal-article">
      <Link className="e-legal-back" href="/e/legal">
        Legal
      </Link>
      <header>
        <h1>{title}</h1>
        <p>{lead}</p>
      </header>
      <nav className="e-legal-contents" aria-label="Page sections">
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {section.title}
          </a>
        ))}
      </nav>
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id}>
          <h2 id={section.id}>{section.title}</h2>
          {section.content}
        </section>
      ))}
    </article>
  );
}
