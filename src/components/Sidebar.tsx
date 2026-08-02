"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const nav = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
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

/** Shared nav body — mark and live page links. The
 *  mobile menu renders it without the logo (its mark lives in the top bar). */
function NavBody({
  onNavigate,
  logo = true,
  label,
}: {
  onNavigate?: () => void;
  logo?: boolean;
  label?: string;
}) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {logo && (
        <Link href="/" aria-label="Intuitum — home" onClick={onNavigate}>
          <Logo className="h-7 w-auto text-ink" title={null} />
        </Link>
      )}

      <nav
        aria-label={label}
        className={`flex flex-col gap-2.5 ${logo ? "mt-10" : ""}`}
      >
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
    </>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);

  // While the full-screen menu is open, lock background scroll and let Escape
  // close it. Cleanup restores the previous overflow so nothing leaks.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = menuRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab") {
        const focusableItems = [
          ...(menuRef.current?.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          ) ?? []),
          toggleRef.current,
        ].filter(Boolean);
        const first = focusableItems[0];
        const last = focusableItems[focusableItems.length - 1];

        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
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
          <Logo className="h-7 w-auto text-ink" title={null} />
        </Link>
      </div>

      {/* Mobile menu — the same NavBody as the desktop sidebar, just without
          the logo (the mark lives in the top bar). It starts BELOW the top bar
          (top-16 = the bar's 4rem height), so the header (logo + X) stays
          visible above it rather than being covered. Only the hamburger/X icon
          animates: the panel appears instantly (no fade, no text stagger).
          Opaque paper covering everything from the header down. The `hidden`
          class is display:none, which already removes the closed menu from the
          tab order and the accessibility tree. */}
      <div
        id="mobile-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-x-0 bottom-0 top-16 z-40 bg-paper lg:hidden ${
          open ? "" : "hidden"
        }`}
      >
        <div
          className="flex flex-col pt-10"
          style={{ paddingInline: "var(--page-margin)" }}
        >
          <NavBody onNavigate={close} logo={false} label="Mobile" />
        </div>
      </div>

      {/* Morphing hamburger / X — fixed at the top-right, above the menu so it
          stays tappable to close. Height matches the top bar; inset by the page
          margin, with extra left padding for a comfortable tap target. */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        className="fixed right-0 top-0 z-50 flex h-16 items-center justify-center pl-6 text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-paper lg:hidden"
        style={{ paddingRight: "var(--page-margin)" }}
      >
        <MenuToggleIcon open={open} />
      </button>
    </>
  );
}
