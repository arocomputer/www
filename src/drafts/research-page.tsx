import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research — Intuitum",
  description:
    "How Intuitum approaches programming as reasoning: program comprehension, inference over syntax, and human-paced collaboration.",
};

const directions = [
  {
    n: "01",
    title: "Program comprehension",
    body: "Before a system can safely change code, it has to understand it. We build models that recover a program's intent, its invariants, and its history — the working memory a senior engineer carries in their head — and keep that model current as the codebase moves.",
  },
  {
    n: "02",
    title: "Reasoning over syntax",
    body: "Autocomplete predicts the next token. We are interested in the next decision: what should change, why, and what it affects. Solo treats editing as inference — it proposes changes it can justify, surfaces its assumptions, and says plainly when it is unsure.",
  },
  {
    n: "03",
    title: "Human-paced collaboration",
    body: "The engineer stays in the loop and stays in control. The tool recedes; the ideas carry. We study how to make a system's reasoning legible to the people who own the code, so trust is earned through explanation rather than assumed.",
  },
];

export default function ResearchPage() {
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
        <h1 className="t-page">Research</h1>
        <p className="t-lead mt-6 max-w-[42rem] text-ink-muted">
          Intuitum is a research company first. Solo is what comes out of it —
          but the work underneath is a longer-term bet on software that
          understands itself.
        </p>

        <div className="mt-12 border-t border-rule">
          {directions.map((d) => (
            <article
              key={d.title}
              className="grid gap-x-10 gap-y-3 border-b border-rule py-9 sm:grid-cols-[7rem_minmax(0,1fr)]"
            >
              <span className="t-meta sm:pt-1.5">{d.n}</span>
              <div className="max-w-[44rem]">
                <h2 className="t-row-title">{d.title}</h2>
                <p className="t-body mt-3 text-ink-muted">{d.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
