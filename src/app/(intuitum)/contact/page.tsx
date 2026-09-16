import type { Metadata, Viewport } from "next";
import { ContactForm } from "./contact-form";
import { ReadingFrame } from "../_components/reading-frame";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Intuitum.",
  alternates: { canonical: "/contact" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/** Plain contact form with a direct email alternative. */
export default function ContactPage() {
  return (
    <ReadingFrame>
      <main id="main" tabIndex={-1} className="reading-main">
        <h1>Contact</h1>
        <p className="contact-intro">
          Write to <a href="mailto:hi@intuitum.sh">hi@intuitum.sh</a> or leave a
          message below.
        </p>
        <ContactForm />
      </main>
    </ReadingFrame>
  );
}
