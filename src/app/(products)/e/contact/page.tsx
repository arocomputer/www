import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "../_components/site-frame";
import { ContactForm } from "./contact-form";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact / AI Agent Harness",
  description:
    "Questions, feedback, and bug reports for e. Get in touch with Intuitum.",
  alternates: { canonical: "https://e.intuitum.sh/contact" },
  openGraph: {
    title: "Contact / AI Agent Harness",
    url: "https://e.intuitum.sh/contact",
  },
};

/** Product contact page, independent of the lab's conversational contact interface. */
export default function ContactPage() {
  return (
    <SiteFrame>
      <div className="e-contact">
        <header>
          <h1>Contact</h1>
          <p>Questions, feedback, or something broken in e?</p>
        </header>
        <div className="e-contact-grid">
          <aside className="e-contact-details">
            <h2>Email us</h2>
            <a href="mailto:contact@intuitum.sh">contact@intuitum.sh</a>
            <p>
              For security issues, use{" "}
              <Link href="/e/legal/report-vulnerability">
                private vulnerability reporting
              </Link>
              . Please leave credentials and private code out of your message.
            </p>
          </aside>
          <ContactForm />
        </div>
      </div>
    </SiteFrame>
  );
}
