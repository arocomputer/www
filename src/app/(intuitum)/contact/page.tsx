import type { Metadata } from "next";
import { ContactForm } from "./contact-form";
import { PageFrame } from "@/app/(intuitum)/_components/page-frame";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Intuitum. Tell us why you're reaching out.",
};

/** Viewport-height contact flow with chat or direct email composition. */
export default function ContactPage() {
  return (
    <PageFrame className="contact-main">
      <h1 className="sr-only">Contact Intuitum</h1>
      <ContactForm />
    </PageFrame>
  );
}
