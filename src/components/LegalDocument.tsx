import Link from "next/link";

export type LegalSection = { heading: string; body: string[] };

const bodyText = "font-serif text-[0.9375rem] leading-[1.6] text-ink";

const sectionHeading =
  "font-sans text-[clamp(1.25rem,1.5vw,1.375rem)] font-normal tracking-[-0.02em] text-ink";

const inlineLink =
  "underline decoration-rule-strong underline-offset-4 transition-colors duration-150 hover:text-accent hover:decoration-accent";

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
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          {/* overflow-x:clip establishes a horizontal clip boundary so text
              selection's "gap fill" is bounded to this text column instead of
              escalating up to <body> and painting a full-viewport-width
              rectangle. It clips nothing real — these pages are prose only. */}
          <div
            className="overflow-x-clip"
            style={{
              paddingInline: "clamp(20px, 3vw, 40px)",
              paddingBlock: "clamp(64px, 9vw, 120px)",
            }}
          >
            <h1 className="t-page">{title}</h1>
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
          </div>
        </div>
      </div>
    </main>
  );
}
