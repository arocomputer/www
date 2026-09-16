"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon } from "../_components/menu-icon";
import type { DocNavGroup } from "./data";

/** Mobile docs navigation opened by the hamburger in the sticky header. */
export function MobileDocsMenu({ groups }: { groups: DocNavGroup[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="e-doc-mobile-menu">
      <button
        className="e-doc-menu-trigger"
        type="button"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        aria-controls="mobile-doc-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        <MenuIcon open={open} />
      </button>
      <nav
        id="mobile-doc-navigation"
        className="e-doc-mobile-panel"
        aria-label="Documentation"
        hidden={!open}
      >
        <div className="e-doc-mobile-primary">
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
          <Link href="/e/changelog" onClick={close}>
            Changelog
          </Link>
        </div>
        {groups.map((group) => (
          <div className="e-doc-group" key={group.label}>
            <p>
              <Link
                className="e-doc-group-link"
                href={`${group.href}#top`}
                onClick={close}
                aria-current={
                  pathname === group.href || "/e" + pathname === group.href
                    ? "page"
                    : undefined
                }
              >
                {group.label}
              </Link>
            </p>
            {group.links.map(([href, title]) => (
              <Link
                key={href}
                href={`${href}#top`}
                onClick={close}
                aria-current={
                  pathname === href || "/e" + pathname === href
                    ? "page"
                    : undefined
                }
              >
                {title}
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}
