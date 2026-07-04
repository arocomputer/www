import Link from "next/link";
import { Section } from "@/components/Section";

const writing = [
  {
    date: "Jun 2026",
    title: "What it means for software to reason",
    excerpt:
      "Most tools complete the next token. The interesting question is what it would take to understand the whole system.",
  },
  {
    date: "Apr 2026",
    title: "Solo and the end of syntax-first tooling",
    excerpt:
      "Editing as inference, not autocomplete — and why the editor should be able to justify the change it proposes.",
  },
  {
    date: "Feb 2026",
    title: "The intuition thesis",
    excerpt:
      "A short argument for building software that carries a working model of its own intent.",
  },
];

const research = [
  {
    n: "01",
    title: "Program comprehension",
    body: "Systems that build a working model of a codebase — its intent, its invariants, its history — before they touch a line.",
  },
  {
    n: "02",
    title: "Reasoning over syntax",
    body: "Editing as inference, not autocomplete. Solo proposes changes it can justify, and says when it is unsure.",
  },
  {
    n: "03",
    title: "Human-paced collaboration",
    body: "The engineer stays in the loop. The tool recedes; the ideas carry. Software made legible to the people who own it.",
  },
];

const quietLink =
  "t-nav inline-flex w-fit items-center border-b border-ink pb-0.5 text-ink transition-colors duration-150 hover:border-accent hover:text-accent";

const soloButtonClass =
  "t-nav inline-flex w-fit items-center rounded-[var(--radius)] border border-rule-strong px-3.5 py-1.5 text-ink transition-colors duration-150 hover:border-accent hover:bg-accent hover:text-paper";

function Hero() {
  return (
    <section>
      <div
        className="grid md:grid-cols-[5rem_minmax(0,1fr)]"
        style={{
          paddingBlock: "clamp(76px, 11vw, 156px)",
          paddingInline: "clamp(20px, 3vw, 40px)",
        }}
      >
        <span className="t-meta mb-6 md:mb-0">01</span>
        <div className="md:pl-8 lg:pl-12">
          <h1 className="t-h1 max-w-[18ch]">
            Intuitum builds software that reasons.
          </h1>
          <p className="t-lead mt-7 text-ink-muted">
            Intuitum is a research company. We build Solo — a development
            environment that reasons about code — and the systems beneath it
            that make software legible to the machines that write it. This page
            is a look at that work.
          </p>
          <div className="mt-9">
            <Link href="#solo" className={soloButtonClass}>
              Solo
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <div className="mx-auto w-full" style={{ maxWidth: "var(--measure-max)" }}>
        {/* Vertical hairlines run the full height — no top/bottom cap. `divide-y`
            draws rules only *between* sections, never on the outer edges. */}
        <div
          className="min-h-svh border-x border-rule divide-y divide-rule"
          style={{ marginInline: "var(--page-margin)" }}
        >
          <Hero />

          <Section id="solo" index="02" label="Solo">
            <h2 className="t-h2 max-w-[24ch]">
              What Solo is.
            </h2>
            <div className="mt-7 max-w-[38rem] space-y-5">
              <p className="t-body text-ink-muted">
                Most tools complete the next token. Solo reads the whole system —
                its structure, its intent, the reasons behind it — and works the
                way a colleague would: planning, proposing, and explaining a
                change before it ships.
              </p>
              <p className="t-body text-ink-muted">
                It runs inside an existing codebase and the tools a team already
                uses. The engineer stays in the loop; the tool stays in the
                background.
              </p>
            </div>
            <pre className="mt-8 max-w-[42rem] overflow-x-auto rounded-[var(--radius)] border border-rule bg-paper-raised p-5 font-mono text-[0.8125rem] leading-relaxed text-ink-muted">
{`solo> explain why the build is slow
  → reading 1,204 modules
  → bottleneck: src/render/* recompiles on every save
  → cause: a barrel export pulls the full tree
  proposed: split the barrel · ~3.1s saved · review?`}
            </pre>
          </Section>

          <Section id="research" index="03" label="Research">
            <h2 className="t-h2 max-w-[22ch]">
              We treat programming as reasoning.
            </h2>
            {/* Ruled grid — hairlines between every cell. */}
            <div className="mt-9 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
              {research.map((r) => (
                <div key={r.title} className="flex flex-col bg-paper p-6">
                  <span className="t-meta">{r.n}</span>
                  <h3 className="t-h3 mt-4">{r.title}</h3>
                  <p className="t-body mt-2.5 text-[0.9375rem] text-ink-muted">
                    {r.body}
                  </p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="careers" index="04" label="Careers">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="t-h2 max-w-[20ch]">
                  Work on problems that don&apos;t have answers yet.
                </h2>
                <p className="t-body mt-5 text-ink-muted">
                  A small team of researchers and engineers in pursuit of
                  software that understands itself. We hire for judgment and
                  curiosity over credentials.
                </p>
              </div>
              <Link href="#" className={`${quietLink} shrink-0`}>
                Open roles
              </Link>
            </div>
          </Section>

          <Section id="writing" index="05" label="Writing">
            {/* Ruled rows — horizontal hairline under each entry. */}
            <ul className="border-t border-rule">
              {writing.map((w) => (
                <li key={w.title} className="border-b border-rule last:border-b-0">
                  <Link
                    href="#"
                    className="group block py-6 transition-colors duration-150 hover:bg-paper-sunken"
                  >
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
                      <h3 className="t-h3 font-normal text-ink transition-colors duration-150 group-hover:text-accent">
                        {w.title}
                      </h3>
                      <span className="t-meta shrink-0 sm:text-right">
                        {w.date}
                      </span>
                    </div>
                    <p className="t-body mt-2 max-w-[46rem] text-[0.9375rem] text-ink-muted">
                      {w.excerpt}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </main>
  );
}
