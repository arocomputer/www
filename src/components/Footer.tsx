import Link from "next/link";
import { Lockup } from "./Lockup";
import { ThemeToggle } from "./ThemeToggle";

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

// Hover mirrors the site's ::selection treatment exactly — same accent
// background and paper text (identical resolved RGB), no padding or radius, and
// no transition, so it snaps on instantly like a real click-drag selection
// rather than fading in like a button. `leading-[normal]` (the CSS keyword, not
// Tailwind's 1.5 `leading-normal`) overrides the inherited 1.6 body line-height,
// which otherwise makes the box ~4px taller than the glyph box a selection
// actually paints. Keyboard focus gets the same highlight (in place of the
// default ring) so hover and focus read identically. Scoped to footer index
// links.
const footLink =
  "block w-fit font-mono text-[0.8125rem] leading-[normal] text-ink-muted hover:bg-accent hover:text-paper focus-visible:bg-accent focus-visible:text-paper focus-visible:outline-none";

export function Footer() {
  return (
    // The top rule is full-bleed: the footer lives outside the centered shell,
    // so this hairline runs edge-to-edge across the whole viewport and caps the
    // page's vertical frame rules where they stop. Below it the content spreads
    // across the full shell width — lockup left, section columns right.
    <footer className="border-t border-rule">
      <div
        className="mx-auto pt-[clamp(44px,6vw,72px)] pb-[clamp(28px,3.5vw,44px)]"
        style={{ maxWidth: "var(--shell-w)", paddingInline: "var(--nav-pad)" }}
      >
        {/* Lockup + controls on the left; section columns to the right. */}
        <div className="flex flex-col gap-14 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="flex flex-col gap-8">
            <Link
              href="/"
              aria-label="Intuitum — home"
              className="flex w-fit text-ink"
            >
              <Lockup className="h-[clamp(60px,6.5vw,92px)] w-auto" title={null} />
            </Link>

            <ThemeToggle />
          </div>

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

        {/* Baseline — quiet copyright line in Geist, like the headers. */}
        <div className="mt-[clamp(28px,3.5vw,44px)]">
          <span className="font-sans text-[0.8125rem] text-ink-faint">
            © 2026 Intuitum, Inc.
          </span>
        </div>
      </div>
    </footer>
  );
}
