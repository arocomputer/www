"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { docGroups } from "./navigation";

/** Desktop topic groups shown beside each documentation article. */
export function DocsSidebar() {
  const pathname = usePathname();
  return (
    <nav className="e-doc-nav" aria-label="Documentation">
      <div className="e-doc-topics">
        {docGroups.map((group) => (
          <div className="e-doc-group" key={group.label}>
            <p>{group.label}</p>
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
