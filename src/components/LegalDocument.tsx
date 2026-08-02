import type { ReactNode } from "react";
import Link from "next/link";
import { BackLink } from "./BackLink";
import { PageFrame } from "./PageFrame";
import { bodyText, inlineLink } from "@/lib/ui";

export type LegalSection = { heading: string; body: ReactNode[] };

const sectionHeading =
  "font-sans text-[clamp(1.25rem,1.5vw,1.375rem)] font-normal tracking-[-0.02em] text-ink";

/**
 * Shared layout for legal documents (Privacy, Terms, Security, …). A single
 * hairline sits under the header; sections run as plain prose with the number
 * inline in the heading — no per-section rules.
 */
export function LegalDocument({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <PageFrame padded>
      <BackLink />
      <h1 className="t-page mt-5">{title}</h1>
      <p className="mt-5 font-mono text-[0.8125rem] text-ink-faint">
        Last updated: {updated}
      </p>

      <div className="mt-8 border-t border-rule" />

      <p className={`${bodyText} mt-10`}>{intro}</p>

      <div className="mt-14 space-y-14">
        {sections.map((section, i) => (
          <section key={section.heading}>
            <h2 className={sectionHeading}>
              {i + 1}. {section.heading}
            </h2>
            <div className="mt-5 space-y-4">
              {section.body.map((para, j) => (
                <p key={j} className={bodyText}>
                  {para}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className={`${bodyText} mt-14`}>
        Questions about this document?{" "}
        <Link href="/contact" className={inlineLink}>
          Contact us
        </Link>
        .
      </p>
    </PageFrame>
  );
}
