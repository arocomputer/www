import Link from "next/link";

/** Shared navigation and black background for every Intuitum inner page. */
export function ReadingFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="reading-shell">
      <nav className="reading-nav" aria-label="Intuitum navigation">
        <Link href="/">Intuitum</Link>
        <div>
          <Link href="/writings">Writings</Link>
          <a href="mailto:contact@intuitum.sh">Contact</a>
          <Link href="/legal">Legal</Link>
        </div>
      </nav>
      {children}
    </div>
  );
}

type PageFrameProps = {
  children: React.ReactNode;
  className?: string;
};

/** ReadingFrame plus the main landmark for policies, utilities, and missing routes. */
export function PageFrame({ children, className = "" }: PageFrameProps) {
  return (
    <ReadingFrame>
      <main
        id="main"
        tabIndex={-1}
        className={`reading-main document-page ${className}`}
      >
        {children}
      </main>
    </ReadingFrame>
  );
}
