import Link from "next/link";

/** Shared navigation and black reading layout for all Intuitum inner pages. */
export function ReadingFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="reading-shell">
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
