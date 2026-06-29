import type { Metadata } from "next";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact — Intuitum",
  description: "Get in touch with Intuitum. Tell us why you're reaching out.",
};

export default function ContactPage() {
  return (
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        {/* Fixed-width frame, left-anchored beside the sidebar — matches the
            homepage. Vertical rules stay put when the window is resized. */}
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          <div
            style={{
              paddingInline: "clamp(20px, 3vw, 40px)",
              paddingBlock: "clamp(64px, 9vw, 120px)",
            }}
          >
            <h1 className="t-page">Contact</h1>

            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  );
}
