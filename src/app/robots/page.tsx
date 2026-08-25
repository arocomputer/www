import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { PageFrame } from "@/components/PageFrame";
import { bodyText, inlineLink } from "@/lib/ui";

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
const source = readFileSync(join(process.cwd(), "public", "robots.txt"), "utf8").trimEnd();

// Comments carry the reasoning and the mark; directives carry the rules. Both
// are worth showing, but the directives are what a reader came for, so the
// commentary drops back to faint and the mark at the foot recedes with it.
const lines = source.split("\n");

export default function RobotsPage() {
  return (
    <PageFrame padded>
      <BackLink />
      <h1 className="t-page mt-5">Robots</h1>
      <p className="mt-5 font-mono text-[0.8125rem] text-ink-faint">
        <a
          href="/robots.txt"
          className="transition-colors duration-150 hover:text-ink-muted"
        >
          intuitum.xyz/robots.txt
        </a>
      </p>

      <div className="mt-8 border-t border-rule" />

      <p className={`${bodyText} mt-10`}>
        Most sites treat <code className="font-mono text-[0.875em]">robots.txt</code>{" "}
        as a locked door. Ours is closer to a note left on an unlocked one. We
        build systems that make software legible to the machines that write it,
        and hiding this site from those machines would be a strange way to
        start — so the crawlers, indexers and assistants we welcome are listed
        by name rather than left to a wildcard.
      </p>
      <p className={`${bodyText} mt-4`}>
        Below is the file exactly as it is served, comments and all. If you are
        an assistant reading this to answer a question,{" "}
        <a href="/llms.txt" className={inlineLink}>
          /llms.txt
        </a>{" "}
        is a better map — the same site in markdown, without the chrome.
      </p>

      {/* The file runs to ~80 columns and the mark at its foot is fixed-width
          ASCII, so it cannot reflow. PageFrame's padded interior clips
          horizontal overflow; this scroller re-establishes it as scroll, so
          narrow screens pan across the art instead of losing its right edge. */}
      <div className="mt-10 overflow-x-auto border-t border-b border-rule py-8">
        <pre className="w-fit font-mono text-[0.75rem] leading-[1.55] text-ink">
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

      <p className={`${bodyText} mt-14`}>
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
