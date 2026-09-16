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
          className={`identity-credit ${spaceGrotesk.className}`}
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
          <nav className="identity-page-links" aria-label="Explore Intuitum">
            <a href="https://github.com/intuitums">GitHub</a>
            <Link href="/writings">Writings</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        </div>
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
          We build tools we want to use ourselves. Usually, that starts with
          something getting in the way: a task that takes too long, or software
          that makes a simple thing difficult.
        </p>
        <p>
          AI gives us new ways to work on those problems. It also gets things
          wrong. We want to make tools you can inspect and change, where you can
          follow what happened and step in when you need to.
        </p>
        <p>
          e is one part of that work. We have other questions to explore, and we
          want Intuitum to be a place where we can try things and share what we
          learn. If something is useful to us, it might be useful to you too.
        </p>
        <p className="identity-signoff">- From the Team</p>
      </section>
    </main>
  );
}
