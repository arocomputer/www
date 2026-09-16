import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { SiteMenu } from "./site-menu";

type Props = { children: ReactNode };

/** Shared product frame; the copyright and resource links remain outside the rails. */
export function SiteFrame({ children }: Props) {
  return (
    <div className="e-site">
      <a className="e-skip" href="#main">
        Skip to content
      </a>
      <div className="e-shell">
        <header className="e-header">
          <Link href="/e" className="e-mark" aria-label="e home">
            <Logo />
          </Link>
          <nav aria-label="Main">
            <Link className="e-nav-link" href="/e/docs">
              Docs
            </Link>
            <Link className="e-nav-link" href="/e/changelog">
              Changelog
            </Link>
            <a
              className="e-button e-button-primary"
              href="https://github.com/intuitums/e"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </nav>
          <SiteMenu />
        </header>
        <main id="main">{children}</main>
      </div>
      <footer className="e-footer">
        <p>© 2026 Intuitum</p>
        <nav aria-label="Resources">
          <Link href="/e/legal">Legal</Link>
          <Link href="/e/contact">Contact</Link>
        </nav>
      </footer>
    </div>
  );
}
