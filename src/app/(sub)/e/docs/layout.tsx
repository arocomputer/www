import type { ReactNode } from "react";
import Link from "next/link";
import { DocsNav } from "./nav";
import { DocsSearch } from "./search";
import { BrandMark } from "../brand-mark";
import "./docs.css";
import "./search.css";

/** Documentation fills its own workspace, independent of the landing-page frame. */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="e-site e-doc-site">
      <a className="e-skip" href="#main">
        Skip to content
      </a>
      <header className="e-doc-header">
        <Link className="e-mark" href="/e" aria-label="e home">
          <BrandMark />
        </Link>
        <DocsSearch />
        <nav aria-label="Main">
          <Link href="/e">Overview</Link>
          <a href="https://github.com/intuitums/e">GitHub</a>
        </nav>
      </header>
      <div className="e-doc-workspace">
        <DocsNav />
        {children}
      </div>
    </div>
  );
}
