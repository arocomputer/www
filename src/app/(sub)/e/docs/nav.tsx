"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const groups = [
  {
    label: "Start",
    links: [
      ["/e/docs", "Getting started"],
      ["/e/docs/models", "Models & providers"],
    ],
  },
  {
    label: "Usage",
    links: [
      ["/e/docs/sessions", "Sessions"],
      ["/e/docs/customization", "Customization"],
      ["/e/docs/automation", "Automation"],
    ],
  },
];

/** Persistent topic groups; page links target the same document-top anchor as Previous and Next. */
export function DocsNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <nav className="e-doc-nav" aria-label="Documentation">
      <button
        className="e-doc-menu"
        aria-expanded={open}
        aria-controls="doc-topics"
        onClick={() => setOpen(!open)}
      >
        Browse docs
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m6 8 4 4 4-4" />
        </svg>
      </button>
      <div id="doc-topics" className="e-doc-topics" data-open={open}>
        {groups.map((group) => (
          <div className="e-doc-group" key={group.label}>
            <p>{group.label}</p>
            {group.links.map(([href, title]) => (
              <Link
                key={href}
                href={`${href}#top`}
                onClick={() => setOpen(false)}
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
