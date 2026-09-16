"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { DocNavGroup } from "./data";

/** Independently scrollable topic groups, focusable for keyboard scrolling. */
export function DocsSidebar({ groups }: { groups: DocNavGroup[] }) {
  const pathname = usePathname();
  return (
    <nav className="e-doc-nav" aria-label="Documentation" tabIndex={0}>
      <div className="e-doc-topics">
        {groups.map((group) => (
          <div className="e-doc-group" key={group.label}>
            <p>
              <Link
                className="e-doc-group-link"
                href={`${group.href}#top`}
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
      </div>
    </nav>
  );
}
