import type { Metadata } from "next";
import { LegalArticle } from "../legal-article";

export const metadata: Metadata = {
  title: "License / AI Agent Harness",
  description: "e is distributed under the MIT license.",
  alternates: { canonical: "https://e.intuitum.sh/legal/license" },
  openGraph: {
    title: "License / AI Agent Harness",
    url: "https://e.intuitum.sh/legal/license",
  },
};

/** Summarize the repository's license without creating additional software terms. */
export default function LicensePage() {
  return (
    <LegalArticle
      title="Software license"
      lead="e is open-source software under the MIT license."
      sections={[
        {
          id: "permissions",
          title: "Using and distributing e",
          content: (
            <>
              <p>
                The MIT license permits use, modification, copying,
                distribution, and sale of the software. Copies or substantial
                portions must include the copyright and permission notices.
              </p>
              <p>
                The software is provided without warranty. Read the{" "}
                <a
                  href="https://github.com/intuitums/e/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  full license in the repository
                </a>{" "}
                for its terms and liability disclaimer. The license accompanying
                your version is the authoritative text.
              </p>
            </>
          ),
        },
        {
          id: "third-parties",
          title: "Providers and dependencies",
          content: (
            <>
              <p>
                The license does not include a model subscription or provider
                credits. Your provider&apos;s terms and fees apply separately.
              </p>
              <p>
                Dependencies and extensions may use different licenses. Check
                their notices before redistributing them.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
