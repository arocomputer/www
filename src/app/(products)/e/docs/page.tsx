import type { Metadata } from "next";

import { Installer } from "../_components/installer";
import { home, neighbours } from "./data";
import { Guide, guideMetadata } from "./guide";

/**
 * The docs root shows e's `getting-started` guide, so the first page a reader
 * lands on is the repository's own text rather than a copy of it. The guide's
 * slug is not a second URL for the same page.
 */
const entry = home();

export const metadata: Metadata = guideMetadata(entry);

/** The first thing to read: install e, connect a model, run a first task. */
export default function DocsHome() {
  const { previous, next } = neighbours(entry.route);
  return (
    <Guide
      entry={entry}
      previous={previous}
      next={next}
      /* The guide lists the install methods in prose; the widget is the same
         choice made interactively, with copy buttons and every package manager. */
      beforeSections={<Installer />}
    />
  );
}
