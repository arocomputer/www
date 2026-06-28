import Link from "next/link";

import { IntuitumMark } from "@/components/intuitum-mark";

const legalLinks = [
  { href: "https://usesolo.dev", label: "Solo" },
  { href: "mailto:hello@intuitum.xyz", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3 text-foreground">
          <IntuitumMark />
          <span className="font-[family-name:var(--font-headline)] text-sm font-medium">
            Intuitum
          </span>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2 md:gap-x-10">
          {legalLinks.map((link) => (
            <li key={link.href}>
              <Link
                className="font-[family-name:var(--font-label)] text-sm text-muted transition-colors hover:text-foreground"
                href={link.href}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
