import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalDocument,
  type LegalSection,
} from "@/app/(intuitum)/_components/legal-document";
import { inlineLink } from "@/app/(intuitum)/_components/text-styles";

export const metadata: Metadata = {
  title: "Security",
  description:
    "How Intuitum protects the Services and the data entrusted to them — security as a design constraint, not an afterthought.",
};

const sections: LegalSection[] = [
  {
    heading: "Our approach",
    body: [
      "Security is a design constraint at Intuitum, not a feature bolted on afterward. We build so that a single failure does not become a catastrophe: least privilege by default, defense in depth, and small, auditable changes over sweeping ones.",
    ],
  },
  {
    heading: "Infrastructure",
    body: [
      "The Services run on established cloud providers with strong physical and network security. We isolate environments, restrict production access, and log administrative actions so they can be reviewed.",
    ],
  },
  {
    heading: "Encryption",
    body: [
      "Data is encrypted in transit with modern TLS and encrypted at rest. Secrets are held in dedicated key management and never committed to source control.",
    ],
  },
  {
    heading: "Access control",
    body: [
      "Access to production systems and customer data is limited to those who need it, protected by strong authentication, and reviewed regularly. We revoke access promptly once it is no longer required.",
    ],
  },
  {
    heading: "Monitoring and response",
    body: [
      "We monitor the Services for anomalies and maintain an incident-response process, so we can detect, contain, and communicate quickly when something goes wrong.",
    ],
  },
  {
    heading: "Development practices",
    body: [
      "Security review is part of how we ship. Dependency scanning, code review, and testing run before changes reach production, and we prefer changes small enough to reason about.",
    ],
  },
  {
    heading: "Reporting a problem",
    body: [
      <>
        If you believe you have found a vulnerability, please tell us through
        our{" "}
        <Link href="/report-vulnerability" className={inlineLink}>
          disclosure process
        </Link>{" "}
        rather than posting it publicly. We read every report and respond.
      </>,
    ],
  },
];

export default function SecurityPage() {
  return (
    <LegalDocument
      title="Security"
      updated="July 1, 2026"
      intro="Security is a design constraint at Intuitum, not a feature bolted on afterward. This page describes how we protect the Services and the data entrusted to them."
      sections={sections}
    />
  );
}
