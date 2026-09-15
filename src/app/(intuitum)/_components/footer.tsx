import Link from "next/link";
import { LEGAL_ENTITY } from "@/lib/operator";

/** Copyright and the legal directory sit at opposite ends of the content column. */
export function Footer() {
  return (
    <footer className="mt-auto flex items-baseline justify-between gap-6 pt-10">
      <p className="text-ink-muted">© 2026 {LEGAL_ENTITY}.</p>
      <nav aria-label="Legal">
        <Link href="/legal">Legal</Link>
      </nav>
    </footer>
  );
}
