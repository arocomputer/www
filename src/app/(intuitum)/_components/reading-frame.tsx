import Link from "next/link";
import { Space_Grotesk } from "next/font/google";

const font = Space_Grotesk({ subsets: ["latin"], display: "swap" });

/** Shared black reading column for writings, the legal directory, and contact. */
export function ReadingFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className={`reading-shell ${font.className}`}>
      <nav className="reading-nav" aria-label="Intuitum navigation">
        <Link href="/">Intuitum</Link>
        <div>
          <Link href="/writings">Writings</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/legal">Legal</Link>
        </div>
      </nav>
      {children}
    </div>
  );
}
