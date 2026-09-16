"use client";

import Link from "next/link";
import { useState } from "react";
import { MenuIcon } from "./menu-icon";

/** Mobile navigation for product pages outside the documentation workspace. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="e-site-mobile-menu">
      <button
        className="e-site-menu-trigger"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="mobile-site-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        <MenuIcon open={open} />
      </button>
      <nav
        id="mobile-site-navigation"
        className="e-site-mobile-panel"
        aria-label="Main"
        hidden={!open}
      >
        <Link href="/e" onClick={close}>
          Home
        </Link>
        <a
          href="https://github.com/intuitums/e"
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
        >
          GitHub
        </a>
        <Link href="/e/docs" onClick={close}>
          Docs
        </Link>
        <Link href="/e/changelog" onClick={close}>
          Changelog
        </Link>
      </nav>
    </div>
  );
}
