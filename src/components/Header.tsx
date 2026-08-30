"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lockup } from "./Lockup";

const nav = [
  { label: "Products", href: "/products" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

/** Sticky site header with desktop links and a full-screen mobile menu. */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }

      if (event.key !== "Tab") return;
      const links = [
        ...(menuRef.current?.querySelectorAll<HTMLElement>("a") ?? []),
      ];
      const first = toggleRef.current;
      const last = links.at(-1);
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] max-w-[var(--shell-w)] items-center justify-between px-[var(--page-margin)]">
        <Link
          href="/"
          aria-label="Intuitum home"
          className="flex h-[1.4rem] text-ink transition-opacity hover:opacity-60"
          onClick={() => setOpen(false)}
        >
          <Lockup className="h-full w-auto" title={null} />
        </Link>

        <div className="flex items-center">
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`rounded-full px-4 py-2 font-sans text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                  item.href === "/contact"
                    ? "ml-2 bg-ink text-paper hover:bg-ink hover:opacity-70"
                    : isActive(item.href)
                      ? "bg-paper-sunken text-ink"
                      : "text-ink-muted hover:bg-paper-sunken hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="relative -mr-3 flex size-11 items-center justify-center rounded-full text-ink hover:bg-paper-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 md:hidden"
          >
            <span aria-hidden="true" className="relative block h-4 w-5">
              <span
                className={`absolute left-0 top-[4px] h-0.5 w-5 bg-current transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`}
              />
              <span
                className={`absolute bottom-[4px] left-0 h-0.5 w-5 bg-current transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`absolute inset-x-0 top-full h-[calc(100svh-4.5rem)] bg-paper px-[var(--page-margin)] pt-8 md:hidden ${open ? "" : "hidden"}`}
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`py-5 font-display text-3xl tracking-[-0.04em] ${
                isActive(item.href) ? "text-ink" : "text-ink-muted"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
