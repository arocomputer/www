import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";
import { inlineLink } from "@/lib/ui";
import { ContactForm } from "./ContactForm";

const EMAIL = "hi@intuitum.sh";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Intuitum. Tell us why you're reaching out.",
};

export default function ContactPage() {
  return (
    <PageFrame padded>
      <h1 className="t-page">Contact</h1>
      <p className="t-lead mt-5 text-ink-muted">
        Research, products, press, hiring, or anything else — tell us why
        you&rsquo;re reaching out and we&rsquo;ll get back to you.
      </p>

      <ContactForm />

      {/* Sits on the page rather than inside <form>, so it survives the form
          being replaced by its success state — someone who has just sent a note
          should still see how to reach us. Fills the dead space below the form
          on tall viewports, and reads as a footnote rather than a second CTA. */}
      <div className="mt-14 max-w-[42rem] border-t border-rule pt-6">
        <p className="font-serif text-[0.9375rem] leading-[1.6] text-ink-muted">
          Rather not fill in a form? Email us directly at{" "}
          <a href={`mailto:${EMAIL}`} className={`${inlineLink} text-ink`}>
            {EMAIL}
          </a>
          . Licensing questions go straight to{" "}
          <a href="mailto:legal@intuitum.sh" className={`${inlineLink} text-ink`}>
            legal@intuitum.sh
          </a>
          .
        </p>
      </div>
    </PageFrame>
  );
}
