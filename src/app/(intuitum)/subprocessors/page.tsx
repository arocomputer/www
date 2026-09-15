import type { Metadata } from "next";
import {
  LegalDocument,
  type LegalSection,
} from "@/app/(intuitum)/_components/legal-document";

export const metadata: Metadata = {
  title: "Subprocessors",
  description:
    "The vendors Intuitum engages to help deliver the Services, referenced by our Data Processing Addendum.",
};

const sections: LegalSection[] = [
  {
    heading: "Current subprocessors",
    body: [
      "Vercel, Inc. — hosting and infrastructure for intuitum.sh and our products. United States.",
      "Resend — delivery of transactional email, including messages sent through our contact form. United States.",
    ],
  },
  {
    heading: "Changes to this list",
    body: [
      "We review this list as our vendors change and will give notice under our Data Processing Addendum before adding or replacing a subprocessor.",
    ],
  },
];

export default function SubprocessorsPage() {
  return (
    <LegalDocument
      title="Subprocessors"
      updated="July 1, 2026"
      intro="Intuitum uses a small number of subprocessors to deliver the Services. This list is referenced by our Data Processing Addendum and reflects who currently touches customer data on our behalf."
      sections={sections}
    />
  );
}
