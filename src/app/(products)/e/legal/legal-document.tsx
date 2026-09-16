import type { ReactNode } from "react";
import Link from "next/link";
import { LegalArticle } from "./legal-article";

export type LegalSection = { heading: string; body: ReactNode[] };
type Props = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contactEmail?: string;
};

/** Render e's local policy documents in its own reading layout, without lab navigation. */
export function LegalDocument({
  title,
  updated,
  intro,
  sections,
  contactEmail,
}: Props) {
  return (
    <LegalArticle
      title={title}
      lead={intro}
      sections={[
        { id: "updated", title: "Last updated", content: <p>{updated}</p> },
        ...sections.map((section, i) => ({
          id: `section-${i + 1}`,
          title: section.heading,
          content: (
            <>
              {section.body.map((paragraph, j) => (
                <p key={j}>{paragraph}</p>
              ))}
            </>
          ),
        })),
        {
          id: "questions",
          title: "Questions",
          content: (
            <p>
              {contactEmail ? (
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              ) : (
                <Link href="/e/contact">Contact us</Link>
              )}
            </p>
          ),
        },
      ]}
    />
  );
}
