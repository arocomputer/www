import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/app/(intuitum)/_components/page-frame";

export const metadata: Metadata = {
  title: "Legal",
  description:
    "Intuitum's terms, privacy policies, data agreements, and security information.",
  alternates: { canonical: "/legal" },
};

const sections = [
  {
    id: "using-our-services",
    title: "Using our services",
    links: [
      {
        href: "/terms",
        title: "Terms of Service",
        description: "Terms for using our services.",
      },
      {
        href: "/acceptable-use",
        title: "Acceptable Use Policy",
        description: "Permitted use and prohibited conduct.",
      },
    ],
  },
  {
    id: "privacy-and-data",
    title: "Privacy and data",
    links: [
      {
        href: "/privacy",
        title: "Privacy Policy",
        description: "What we collect and how we use it.",
      },
      {
        href: "/dpa",
        title: "Data Processing Addendum",
        description: "Terms for processing customer data.",
      },
      {
        href: "/subprocessors",
        title: "Subprocessors",
        description: "Providers that process data on our behalf.",
      },
    ],
  },
  {
    id: "security",
    title: "Security",
    links: [
      {
        href: "/security",
        title: "Security practices",
        description: "How we protect our services and data.",
      },
      {
        href: "/report-vulnerability",
        title: "Report a vulnerability",
        description: "Scope, safe harbor, and how to report.",
      },
    ],
  },
];

/** A grouped directory of the existing policies, agreements, and security pages. */
export default function LegalPage() {
  return (
    <PageFrame>
      <h1 className="t-page">Legal</h1>
      <p className="mt-3">Policies and commitments for our services.</p>
      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.id} aria-labelledby={section.id}>
            <h2 id={section.id} className="t-h2">
              {section.title}
            </h2>
            <ul className="mt-3 space-y-3">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.title}</Link>
                  <p className="text-ink-faint">{link.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageFrame>
  );
}
