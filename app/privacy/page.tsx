import type { Metadata } from "next";
import { Page } from "@/components/page";
import { LEGAL_ENTITY } from "@/utils/site";
import { Contents } from "./components/contents";
import { privacySections } from "./sections";
import styles from "./privacy.module.css";

/** Each section's colour, in turn: its squares, its dashed line, and the contents' bump while you read it. */
// Our blue is too dark to read as a colour on the dark page, so it lifts there.
const ACCENTS = [
  "light-dark(var(--blue), color-mix(in srgb, var(--blue), white 35%))",
  "var(--yellow)",
  "var(--orange)",
];
const accentOf = (index: number) => ACCENTS[index % ACCENTS.length];

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Aro receives, what it never sees, how long it keeps it, and how to have it deleted.",
  alternates: { canonical: "/privacy" },
};

/**
 * The privacy policy: its contents in the left margin, and each section's
 * points "in simple terms", if it has any, in the right one, each section in one of Aro's
 * accents in turn, joined to the heading by a dashed
 * line (under the heading on narrower screens). Change the date whenever the
 * text changes.
 */
export default function Privacy() {
  return (
    <Page title="Aro Privacy Policy">
      <p className={styles.updated}>Last updated: December 19, 2026</p>
      <div className={styles.policy}>
        <Contents sections={privacySections} />
        <p className={styles.intro}>
          This policy is from {LEGAL_ENTITY} (“Aro,” “we,” or “us”). It covers
          aro.computer and its subdomains, our products, and anything you send
          us.
        </p>
        {privacySections.map((section, i) => (
          <section
            key={section.id}
            className={styles.section}
            style={{ "--accent": accentOf(i) } as React.CSSProperties}
          >
            <h2 id={section.id} className={styles.heading}>
              {section.heading}
            </h2>
            {section.simple && (
              <aside className={styles.simple}>
                <p className={styles.label}>In simple terms</p>
                {section.simple.map(([lead, text]) => (
                  <p key={lead}>
                    <strong>{lead}</strong> {text}
                  </p>
                ))}
              </aside>
            )}
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                dangerouslySetInnerHTML={{ __html: paragraph }}
              />
            ))}
          </section>
        ))}
      </div>
    </Page>
  );
}
