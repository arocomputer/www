"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { BackIcon } from "./back-icon";

/** Compact squircle mark with homepage navigation or an inner-page back link. */
export function Header() {
  const pathname = usePathname();
  const home = pathname === "/";

  return (
    <header
      className={
        pathname === "/contact"
          ? "contact-header"
          : "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      }
    >
      <Link
        href="/"
        aria-label="Intuitum home"
        className={`header-mark group flex shrink-0 items-center justify-center text-ink ${home ? "size-12 sm:size-10" : "size-10"}`}
      >
        <Logo
          className={`${home ? "size-6 sm:size-5" : "size-5"} transition-opacity group-hover:opacity-60`}
          title={null}
        />
      </Link>
      <nav aria-label="Site" className="flex flex-wrap gap-x-5 gap-y-1">
        {home ? (
          <>
            <Link href="/products">products</Link>
            <Link href="/contact">contact</Link>
          </>
        ) : (
          <Link href="/" className="inline-flex items-center gap-1">
            <BackIcon />
            <span>back</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
