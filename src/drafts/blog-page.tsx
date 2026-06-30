import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Blog — Intuitum",
  description:
    "Notes on comprehension, reasoning, and the tools we build at Intuitum.",
};

const posts = [
  {
    date: "Jun 2026",
    title: "What it means for software to reason",
    excerpt:
      "Most tools complete the next token. The harder, more useful question is what it would take to understand a whole system — and to act on that understanding.",
  },
  {
    date: "Apr 2026",
    title: "Solo and the end of syntax-first tooling",
    excerpt:
      "Editing as inference, not autocomplete — and why a development environment should be able to justify the change it proposes before you accept it.",
  },
  {
    date: "Feb 2026",
    title: "The intuition thesis",
    excerpt:
      "A short argument for building software that carries a working model of its own intent — and what that unlocks for the people who maintain it.",
  },
];

export default function BlogPage() {
  return (
    <main>
      <div
        className="mx-auto w-full"
        style={{
          maxWidth: "var(--measure-max)",
          paddingInline: "var(--page-margin)",
          paddingBlock: "clamp(64px, 9vw, 120px)",
        }}
      >
        <h1 className="t-page">Blog</h1>

        <ul className="mt-10 border-t border-rule">
          {posts.map((p) => (
            <li key={p.title} className="border-b border-rule">
              <Link
                href="#"
                className="group block py-9 transition-colors duration-150"
              >
                <div className="grid gap-x-10 gap-y-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
                  <time className="t-meta sm:pt-1.5">{p.date}</time>
                  <div className="max-w-[44rem]">
                    <h2 className="t-row-title transition-colors duration-150 group-hover:text-accent">
                      {p.title}
                    </h2>
                    <p className="t-body mt-3 text-[0.9375rem] text-ink-muted">
                      {p.excerpt}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
