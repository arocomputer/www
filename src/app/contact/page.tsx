import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Intuitum. Tell us why you're reaching out.",
};

export default function ContactPage() {
  return (
    <PageFrame padded>
      <h1 className="t-page">Contact</h1>

      <ContactForm />
    </PageFrame>
  );
}
