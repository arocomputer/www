import Link from "next/link";
import { Lockup } from "./Lockup";
import { ThemeToggle } from "./ThemeToggle";
import { LEGAL_ENTITY } from "@/lib/entity";

// Legal + security index — no headings, mono links, in the style of a colophon.
// Product/research/writing pages aren't wired yet, so we don't advertise them.
const linkColumns = [
  [
    { label: "Terms of Service", href: "/terms" },
    { label: "Acceptable Use Policy", href: "/acceptable-use" },
    { label: "Data Processing Addendum", href: "/dpa" },
    { label: "Subprocessors", href: "/subprocessors" },
  ],
  [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Security", href: "/security" },
    { label: "Report a Vulnerability", href: "/report-vulnerability" },
  ],
];

// Footer links use a sharp black highlight on hover and keyboard focus.
const footLink =
  "block w-fit font-mono text-[0.8125rem] leading-[normal] text-ink-muted hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none";

export function Footer() {
  return (
    // The footer stays unframed and spreads across the full shell width.
    <footer>
      <div
        className="mx-auto pt-[clamp(44px,6vw,72px)] pb-[clamp(28px,3.5vw,44px)]"
        style={{ maxWidth: "var(--shell-w)", paddingInline: "var(--nav-pad)" }}
      >
        {/* Lockup on the left; section columns to the right. */}
        <div className="flex flex-col gap-14 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <Link
            href="/"
            aria-label="Intuitum — home"
            className="flex w-fit text-ink"
          >
            <Lockup className="h-[clamp(28px,3vw,44px)] w-auto" title={null} />
          </Link>

          <nav
            aria-label="Footer"
            className="grid grid-cols-1 gap-x-12 gap-y-3 sm:grid-cols-2 sm:gap-x-16 lg:pt-1.5"
          >
            {linkColumns.map((col, i) => (
              <ul key={i} className="flex flex-col gap-3">
                {col.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={footLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>

        {/* Baseline — quiet copyright line in Geist, like the headers, with
            the theme toggle at the far end. */}
        <div className="mt-[clamp(28px,3.5vw,44px)] flex items-center justify-between">
          <span className="font-sans text-[0.8125rem] text-ink-faint">
            © 2026 {LEGAL_ENTITY}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
