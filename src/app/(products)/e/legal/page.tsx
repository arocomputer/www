import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Legal / AI Agent Harness",
  description: "Licensing, privacy, and security information for e.",
  alternates: { canonical: "https://e.intuitum.sh/legal" },
  openGraph: {
    title: "Legal / AI Agent Harness",
    url: "https://e.intuitum.sh/legal",
  },
};

const groups = [
  {
    title: "Using e",
    links: [
      {
        href: "/e/legal/license",
        title: "Software license",
        description:
          "The MIT license for using, modifying, and distributing e.",
      },
      {
        href: "/e/legal/terms",
        title: "Terms of service",
        description: "Terms for this website and its services.",
      },
    ],
  },
  {
    title: "Privacy & data",
    links: [
      {
        href: "/e/legal/privacy",
        title: "Privacy",
        description: "How information is collected, used, and protected.",
      },
    ],
  },
  {
    title: "Security",
    links: [
      {
        href: "/e/legal/safety",
        title: "Safety & privacy",
        description:
          "Tool permissions, directory trust, and handling sensitive data.",
      },
      {
        href: "/e/legal/report-vulnerability",
        title: "Report a vulnerability",
        description:
          "Private reporting instructions and the scope of safe harbor.",
      },
    ],
  },
];

/** List e's policies in rule-separated semantic groups without visible category labels. */
export default function LegalPage() {
  return (
    <div className="e-legal-directory">
      <header>
        <h1>Legal</h1>
      </header>
      {groups.map((group) => (
        <section className="e-legal-group" key={group.title}>
          <h2 className="e-visually-hidden">{group.title}</h2>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>
                  <h3>{link.title}</h3>
                  <p>{link.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="e-legal-contact">
        Questions about these documents?{" "}
        <a href="mailto:legal@intuitum.sh">legal@intuitum.sh</a>
      </p>
    </div>
  );
}
