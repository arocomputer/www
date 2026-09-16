import type { ReactNode } from "react";
import Link from "next/link";
import { DocsSidebar } from "./sidebar";
import { DocsSearch } from "./search";
import { sidebar } from "./data";
import { Logo } from "../_components/logo";
import { MobileDocsMenu } from "./mobile-menu";
import "./docs.css";
import "./search.css";

/** Documentation fills its own workspace, independent of the landing-page frame. */
export default function DocsLayout({ children }: { children: ReactNode }) {
  const groups = sidebar();
  return (
    <div className="e-site e-doc-site">
      <a className="e-skip" href="#main">
        Skip to content
      </a>
      <header className="e-doc-header">
        <Link className="e-mark" href="/e" aria-label="e home">
          <Logo />
        </Link>
        <DocsSearch groups={groups} />
        <nav aria-label="Main">
          <Link href="/e">Home</Link>
          <Link href="/e/changelog">Changelog</Link>
          <a
            href="https://github.com/intuitums/e"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </nav>
        <MobileDocsMenu groups={groups} />
      </header>
      <div className="e-doc-workspace">
        <DocsSidebar groups={groups} />
        {children}
      </div>
    </div>
  );
}
