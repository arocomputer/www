import Link from "next/link";
import type { Viewport } from "next";
import { Space_Grotesk } from "next/font/google";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-identity",
  display: "swap",
});

/** Match native browser chrome to the homepage canvas. */
export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/** Static lockup, navigation, and a team note; the product credit stays fixed. */
export default function Home() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className={`identity-home ${spaceGrotesk.variable}`}
    >
      <Link href="/legal" className="identity-legal">
        Legal
      </Link>
      <header className="identity-top">
        <a
          href="https://e.intuitum.sh"
          className="identity-credit"
          aria-label="The team behind e. Visit e."
        >
          <span>the team behind</span>
          <svg
            width="12"
            height="15"
            viewBox="0 0 400 500"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="100" width="300" height="100" />
            <rect y="200" width="300" height="100" />
            <rect x="100" y="400" width="300" height="100" />
          </svg>
        </a>
      </header>
      <div className="identity-title">
        <div className="identity-lockup-stage">
          <h1 className="identity-lockup">
            <span className="sr-only">Intuitum</span>
          </h1>
        </div>
        <nav className="identity-page-links" aria-label="Explore Intuitum">
          <a
            href="https://github.com/intuitums"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <Link href="/writings">Writings</Link>
          <a href="mailto:contact@intuitum.sh">Contact</a>
        </nav>
        <a href="#manifesto" className="identity-manifesto-link">
          Manifesto
        </a>
      </div>
      <section
        id="manifesto"
        className="identity-manifesto"
        aria-label="Our manifesto"
      >
        <p>
          Intuitum builds useful software for the future of humanity. We build
          in the open so people can understand our work, question it, and
          contribute to it.
        </p>
        <p>
          Clarity matters in what we make and how we communicate. Our work
          should be understandable to someone encountering it for the first
          time.
        </p>
        <p>
          We want to build things that remain useful for years. That takes
          patience, experimentation, and a willingness to change our minds.
        </p>
        <p className="identity-signoff">- From the Team</p>
      </section>
    </main>
  );
}
