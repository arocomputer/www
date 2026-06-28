import Link from "next/link";

import { IntuitumMark } from "@/components/intuitum-mark";

const navItems = [
  { href: "#story", label: "Story" },
  { href: "#solo", label: "Solo" },
  { href: "#updates", label: "Updates" },
  { href: "https://usesolo.dev", label: "Solo site", external: true },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link
          aria-label="Intuitum home"
          className="inline-flex items-center gap-3 text-foreground"
          href="/"
        >
          <IntuitumMark />
          <span className="sr-only">Intuitum</span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {navItems.map((item) =>
            item.external ? (
              <a
                key={item.href}
                className="font-[family-name:var(--font-headline)] text-sm text-muted transition-colors hover:text-foreground"
                href={item.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {item.label}
              </a>
            ) : (
              <a
                key={item.href}
                className="font-[family-name:var(--font-headline)] text-sm text-muted transition-colors hover:text-foreground"
                href={item.href}
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <button
          aria-label="Open menu"
          className="font-[family-name:var(--font-headline)] text-sm text-foreground md:hidden"
          type="button"
        >
          Menu
        </button>
      </div>
    </header>
  );
}
