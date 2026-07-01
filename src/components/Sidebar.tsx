"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const nav = [
  { label: "Home", href: "/" },
  { label: "Contact", href: "/contact" },
];

// Three bars that morph into an X: the outer two slide to the middle and rotate
// ±45° while the center bar fades out. Each bar is centered on the midline
// (top-1/2 + a half-height offset) so its transform is free to animate — closed
// state pushes the outer bars apart, open state collapses + rotates them.
function MenuToggleIcon({ open }: { open: boolean }) {
  const bar =
    "absolute left-0 top-1/2 -mt-[0.75px] h-[1.5px] w-6 rounded-full bg-current";
  return (
    <span className="relative block h-4 w-6" aria-hidden="true">
      <span
        className={`${bar} transition-transform duration-300 ease-[var(--ease)] ${
          open ? "rotate-45" : "-translate-y-[5px]"
        }`}
      />
      <span
        className={`${bar} transition-opacity duration-200 ease-[var(--ease)] ${
          open ? "opacity-0" : "opacity-100"
        }`}
      />
      <span
        className={`${bar} transition-transform duration-300 ease-[var(--ease)] ${
          open ? "-rotate-45" : "translate-y-[5px]"
        }`}
      />
    </span>
  );
}

// Active page renders in the accent; everything else is muted. Hover always
// goes to ink (the "white" hover), active or not.
const linkBase =
  "t-nav block w-fit transition-colors duration-150 hover:text-ink";

const soloButtonClass =
  "t-nav inline-flex w-fit items-center rounded-[var(--radius)] border border-rule-strong px-3.5 py-1.5 text-ink transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-paper";

/** Shared nav body — mark, plain text links, the single product button. */
function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <Link href="/" aria-label="Intuitum — home" onClick={onNavigate}>
        <Logo className="h-7 w-auto text-ink" />
      </Link>

      <nav className="mt-10 flex flex-col gap-2.5">
        {nav.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive(item.href) ? "page" : undefined}
            className={`${linkBase} ${
              isActive(item.href) ? "text-accent" : "text-ink-muted"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <Link href="/#solo" onClick={onNavigate} className={`${soloButtonClass} mt-6`}>
        Solo
      </Link>
    </>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // While the full-screen menu is open, lock background scroll and let Escape
  // close it. Cleanup restores the previous overflow so nothing leaks.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      {/* Desktop — plain nav floating in the left margin, anchored ~35% down
          the viewport (raised above center). No panel, no border. The fixed
          layer spans the full height but is `pointer-events-none` so its empty
          area doesn't swallow clicks meant for content beneath it (e.g. the
          footer's theme control); only the nav content re-enables events. */}
      <div
        className="pointer-events-none fixed top-0 z-40 hidden h-svh w-[var(--sidebar-w)] flex-col lg:flex"
        style={{
          // Align to the left edge of the centered shell (not the viewport).
          left: "max(0px, calc((100vw - var(--shell-w)) / 2))",
          paddingTop: "calc(35vh - 7.5rem)",
          paddingInline: "var(--nav-pad)",
        }}
      >
        <div className="pointer-events-auto flex flex-col">
          <NavBody />
        </div>
      </div>

      {/* Mobile top bar — mark centered. The toggle is a separate fixed button
          (below) so it stays above the full-screen menu and can morph. */}
      <div
        className="sticky top-0 z-30 flex items-center justify-center border-b border-rule bg-paper/85 backdrop-blur-sm lg:hidden"
        style={{ paddingInline: "var(--page-margin)", minHeight: "4rem" }}
      >
        <Link href="/" aria-label="Intuitum — home" className="justify-self-center">
          <Logo className="h-7 w-auto text-ink" />
        </Link>
      </div>

      {/* Full-screen mobile menu — fills the viewport, fades in, links rise in
          with a short stagger. Opaque paper so it fully covers the page. */}
      <div
        id="mobile-menu"
        className={`fixed inset-0 z-40 bg-paper transition-opacity duration-300 ease-[var(--ease)] lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
      >
        <nav
          aria-label="Mobile"
          className="flex h-full flex-col justify-center gap-3 overflow-y-auto py-24"
          style={{ paddingInline: "var(--page-margin)" }}
        >
          {nav.map((item, i) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={close}
              tabIndex={open ? 0 : -1}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`w-fit font-sans text-[clamp(2.25rem,11vw,3.25rem)] font-medium tracking-tight transition duration-300 ease-[var(--ease)] ${
                isActive(item.href) ? "text-accent" : "text-ink"
              } ${open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
              style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#solo"
            onClick={close}
            tabIndex={open ? 0 : -1}
            className={`mt-6 inline-flex w-fit items-center rounded-[var(--radius)] border border-rule-strong px-5 py-2.5 font-sans text-lg text-ink transition duration-300 ease-[var(--ease)] hover:border-accent hover:bg-accent hover:text-paper ${
              open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            }`}
            style={{ transitionDelay: open ? `${120 + nav.length * 70}ms` : "0ms" }}
          >
            Solo
          </Link>
        </nav>
      </div>

      {/* Morphing hamburger / X — fixed at the top-right, above the menu so it
          stays tappable to close. Height matches the top bar; inset by the page
          margin, with extra left padding for a comfortable tap target. */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="fixed right-0 top-0 z-50 flex h-16 items-center justify-center pl-6 text-ink lg:hidden"
        style={{ paddingRight: "var(--page-margin)" }}
      >
        <MenuToggleIcon open={open} />
      </button>
    </>
  );
}
