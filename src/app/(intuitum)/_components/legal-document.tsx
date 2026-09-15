import Link from "next/link";
import type { ReactNode } from "react";
import { PageFrame } from "./page-frame";

export type LegalSection = { heading: string; body: ReactNode[] };

type LegalDocumentProps = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  contactEmail?: string;
};

/** Numbered legal prose. An optional email routes questions to the right team. */
export function LegalDocument({
  title,
  updated,
  intro,
  sections,
  contactEmail,
}: LegalDocumentProps) {
  return (
    <PageFrame>
      <div className="document-flow">
        <h1 className="t-page">{title}</h1>
        <p>Last updated: {updated}</p>
        <p>{intro}</p>
        {sections.map((section, i) => (
          <section key={section.heading} className="document-flow">
            <h2 className="t-h2">
              {i + 1}. {section.heading}
            </h2>
            {section.body.map((para, j) => (
              <p key={j}>{para}</p>
            ))}
          </section>
        ))}
        <p>
          Questions about this document?{" "}
          {contactEmail ? (
            <>
              Email{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-2"
              >
                {contactEmail}
              </a>
              .
            </>
          ) : (
            <>
              <Link href="/contact" className="underline underline-offset-2">
                Contact us
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </PageFrame>
  );
}
