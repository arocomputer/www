"use client";

import { useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";

const nav = [
  { label: "Home", href: "/" },
  { label: "Research", href: "/#research" },
  { label: "Writing", href: "/#writing" },
  { label: "Careers", href: "/#careers" },
  { label: "Contact", href: "mailto:hello@intuitum.xyz" },
];

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const linkClass =
  "t-nav block w-fit text-ink-muted transition-colors duration-150 hover:text-ink";

const soloButtonClass =
  "t-nav inline-flex w-fit items-center rounded-[var(--radius)] border border-rule-strong px-3.5 py-1.5 text-ink transition-colors duration-150 hover:border-ink";

/** Shared nav body — mark, plain text links, the single product button. */
function NavBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link href="/" aria-label="Intuitum — home" onClick={onNavigate}>
        <Logo className="h-7 w-auto text-ink" />
      </Link>

      <nav className="mt-10 flex flex-col gap-2.5">
        {nav.map((item) => (
          <Link key={item.label} href={item.href} onClick={onNavigate} className={linkClass}>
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
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      {/* Desktop — plain nav floating in the left margin, anchored ~35% down
          the viewport (raised above center). No panel, no border. */}
      <div
        className="fixed top-0 left-0 z-40 hidden h-svh w-[var(--sidebar-w)] flex-col lg:flex"
        style={{
          paddingTop: "calc(35vh - 7.5rem)",
          paddingInline: "clamp(24px, 2.5vw, 44px)",
        }}
      >
        <NavBody />
      </div>

      {/* Mobile top bar — mark centered, menu button left */}
      <div
        className="sticky top-0 z-30 grid grid-cols-[1fr_auto_1fr] items-center border-b border-rule bg-paper/85 backdrop-blur-sm lg:hidden"
        style={{ paddingInline: "var(--page-margin)", minHeight: "4rem" }}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="-ml-2 justify-self-start p-2 text-ink"
        >
          <MenuIcon />
        </button>
        <Link href="/" aria-label="Intuitum — home" className="justify-self-center">
          <Logo className="h-7 w-auto text-ink" />
        </Link>
        <span aria-hidden="true" />
      </div>

      {/* Mobile drawer scrim */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(78vw,280px)] flex-col bg-paper transition-transform duration-[240ms] ease-[var(--ease)] lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ paddingTop: "1.75rem", paddingInline: "var(--page-margin)" }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close menu"
          className="mb-8 -ml-2 w-fit p-2 text-ink-muted"
        >
          <CloseIcon />
        </button>
        <NavBody onNavigate={close} />
      </div>
    </>
  );
}
