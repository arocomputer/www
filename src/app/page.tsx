const integrations = [
  "Claude Code",
  "Codex CLI",
  "GitHub Copilot",
  "Anthropic",
  "OpenAI",
  "VS Code OSS",
];

const updates = [
  {
    date: "06.27.26",
    title: "Introducing the Intuitum home on the open web",
  },
  {
    date: "06.24.26",
    title: "Solo ships with bring-your-own AI subscriptions",
  },
  {
    date: "06.18.26",
    title: "Why we built an IDE that stays out of the way",
  },
];

function SectionShell({
  index,
  id,
  children,
}: {
  index: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative px-6 py-20 md:py-28" id={id}>
      <div className="editorial-column">
        <p className="section-index mb-10">{index}</p>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SectionShell id="story" index="01">
        <h1 className="headline max-w-[34rem]">
          Intuitum operates Solo, an AI-native code editor.
        </h1>

        <div className="prose-serif mt-10 max-w-[38rem]">
          <p>
            We believe software should expand what a single person can build —
            not by adding another subscription layer, but by meeting developers
            where they already work and letting them choose the intelligence
            behind the editor.
          </p>
          <p>
            Solo is built on VS Code OSS and connects the AI tools you already
            pay for. Claude Code, Codex CLI, Copilot, or your own API keys —
            wired directly into the editing experience, without an extra fee
            from us.
          </p>
          <p>
            <span className="text-emphasis">
              Intuitum helps developers stay in flow:
            </span>{" "}
            fewer context switches, fewer locked-in stacks, and an editor that
            treats AI as infrastructure rather than a product bundle.
          </p>
        </div>
      </SectionShell>

      <div className="px-6 pb-20 md:pb-28">
        <div className="editorial-column">
          <div className="logo-grid">
            {integrations.map((name) => (
              <div className="logo-grid-item" key={name}>
                {name}
              </div>
            ))}
          </div>
        </div>
      </div>

      <SectionShell id="solo" index="02">
        <h2 className="headline max-w-[30rem]">
          A rare kind of editor for a rare kind of company.
        </h2>

        <div className="prose-serif mt-10 max-w-[38rem]">
          <p>
            Most AI IDEs ask you to rent their model. Solo asks you to bring
            yours. That inversion changes the product: less platform, more
            instrument. Less pitch deck, more workshop.
          </p>
          <p>
            Intuitum is a family company. We build carefully, ship deliberately,
            and prefer interfaces that feel editorial rather than promotional —
            because the work itself should be the proof.
          </p>
        </div>
      </SectionShell>

      <SectionShell index="03">
        <h2 className="headline max-w-[18rem]">Explore Solo</h2>

        <div className="prose-serif mt-10 max-w-[38rem]">
          <p>
            Solo is available now. Visit the product site for downloads, docs,
            and release notes as we continue shaping the editor in public.
          </p>
        </div>

        <div className="mt-10">
          <a
            className="button-primary"
            href="https://usesolo.dev"
            rel="noopener noreferrer"
            target="_blank"
          >
            Go to usesolo.dev
          </a>
        </div>
      </SectionShell>

      <section className="border-t border-border px-6 py-20 md:py-24" id="updates">
        <div className="mx-auto w-full max-w-6xl">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="section-index mb-4">Updates</p>
              <h2 className="headline">From the workbench</h2>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {updates.map((item) => (
              <article className="article-card" key={item.title}>
                <div aria-hidden="true" className="article-thumb" />
                <div>
                  <p className="article-title">{item.title}</p>
                  <p className="article-date mt-2">{item.date}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
