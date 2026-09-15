import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { PageFrame } from "@/app/(intuitum)/_components/page-frame";
import { bodyText, inlineLink } from "@/app/(intuitum)/_components/text-styles";

export const metadata: Metadata = {
  title: "Robots",
  description:
    "Intuitum's crawl rules, in full. We welcome AI crawlers, search indexers and user-triggered assistants by name — this page is the file at /robots.txt, rendered for people.",
};

// The file itself, read at build time. A hand-copied transcript would drift
// from the served file the first time someone edits one and not the other, and
// a crawl-rules page that disagrees with the crawl rules is worse than none.
// The page is statically rendered, so this read happens during `next build`
// and the contents are inlined into the HTML — nothing touches the filesystem
// at request time.
const source = readFileSync(
  join(process.cwd(), "public", "robots.txt"),
  "utf8",
).trimEnd();

// Comments carry the reasoning and the mark; directives carry the rules. Both
// are worth showing, but the directives are what a reader came for, so the
// commentary drops back to faint and the mark at the foot recedes with it.
const lines = source.split("\n");

/** Crawl policy with a horizontally scrollable, verbatim source transcript. */
export default function RobotsPage() {
  return (
    <PageFrame>
      <h1 className="t-page">Robots</h1>
      <p className="mt-5">
        <a
          href="/robots.txt"
          className="transition-colors duration-150 hover:text-ink-muted"
        >
          intuitum.sh/robots.txt
        </a>
      </p>

      <p className={`${bodyText} mt-5`}>
        Most sites treat{" "}
        <code className="font-mono text-[0.875em]">robots.txt</code> as a locked
        door. Ours is closer to a note left on an unlocked one. We build systems
        that make software legible to the machines that write it, and hiding
        this site from those machines would be a strange way to start — so the
        crawlers, indexers and assistants we welcome are listed by name rather
        than left to a wildcard.
      </p>
      <p className={`${bodyText} mt-4`}>
        Below is the file exactly as it is served, comments and all. If you are
        an assistant reading this to answer a question,{" "}
        <a href="/llms.txt" className={inlineLink}>
          /llms.txt
        </a>{" "}
        is a better map — the same site in markdown, without the chrome.
      </p>

      {/* Preserve source formatting without widening the document column. */}
      <div
        className="mt-5 overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="robots.txt source"
      >
        <pre className="w-fit font-mono text-xs leading-5 text-ink">
          {lines.map((line, i) => (
            <span
              key={i}
              className={line.startsWith("#") ? "text-ink-faint" : undefined}
            >
              {line}
              {"\n"}
            </span>
          ))}
        </pre>
      </div>

      <p className={`${bodyText} mt-5`}>
        Think a rule here is wrong, or crawling us and hitting something you did
        not expect?{" "}
        <Link href="/contact" className={inlineLink}>
          Tell us
        </Link>
        .
      </p>
    </PageFrame>
  );
}
