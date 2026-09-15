import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

type Props = { children: ReactNode };

/** Shared product frame; the copyright and resource links remain outside the rails. */
export function SiteFrame({ children }: Props) {
  return <div className="e-site">
    <a className="e-skip" href="#main">Skip to content</a>
    <div className="e-shell">
      <header className="e-header">
        <Link href="/e" className="e-mark" aria-label="e home"><BrandMark /></Link>
        <nav aria-label="Main"><Link className="e-button" href="/e/docs">Docs</Link><a className="e-button" href="https://github.com/intuitums/e">GitHub</a></nav>
      </header>
      <main id="main">{children}</main>
    </div>
    <footer className="e-footer">
      <p>© 2026 Intuitum</p>
      <nav aria-label="Resources"><Link href="/e/legal">Legal</Link><Link href="/e/contact">Contact</Link></nav>
    </footer>
  </div>;
}
