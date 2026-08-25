import type { Metadata } from "next";
import { PageFrame } from "@/components/PageFrame";

const E_SOURCE_URL = "https://github.com/intuitumxyz/e";
const RUNFRAME_URL = "https://runframe.app";
const DIFFUSE_URL = "https://github.com/intuitumxyz/diffuse";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Software built by Intuitum: 𝑒, Runframe, and Diffuse.",
};

/** Runframe's supplied mark, inlined verbatim — do not recompose. */
function RunframeMark({ className }: { className?: string }) {
  return (
    <svg
      width="945"
      height="945"
      viewBox="0 0 945 945"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M945 709.765L708.75 945L0 942.292V235.235L236.25 0L945 1.35387V709.765ZM236.25 709.765H708.75V235.235H236.25V709.765Z"
        fill="#111111"
      />
    </svg>
  );
}

/** Diffuse's supplied mark, inlined verbatim — do not recompose. */
function DiffuseMark({ className }: { className?: string }) {
  return (
    <svg
      width="752"
      height="749"
      viewBox="0 0 752 749"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M751.465 561.401H563.599V187.134C672.954 241.515 751.465 366.27 751.465 561.401Z"
        fill="black"
      />
      <path
        d="M563.599 0V187.134L187.866 187.134C242.46 78.2052 367.704 0 563.599 0Z"
        fill="black"
      />
      <path
        d="M187.866 748.535V561.401H563.599C509.005 670.33 383.761 748.535 187.866 748.535Z"
        fill="black"
      />
      <path
        d="M0 187.134L187.866 187.134V561.401C78.5112 507.021 0 382.265 0 187.134Z"
        fill="black"
      />
    </svg>
  );
}

type ProductPanelProps = {
  index: string;
  /** Artwork panel background and text color. */
  panelClassName: string;
  indexClassName: string;
  /** Accessible product name when the visible artwork is decorative. */
  name: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
  children: React.ReactNode;
};

/** One product specimen: artwork field beside a concise description column. */
function ProductPanel({
  index,
  panelClassName,
  indexClassName,
  name,
  title,
  description,
  href,
  linkLabel,
  children,
}: ProductPanelProps) {
  const headingId = `product-${index}`;

  return (
    <article aria-labelledby={headingId} className="">
      <div className="grid md:grid-cols-[minmax(0,1.08fr)_minmax(22rem,0.92fr)]">
        <div
          className={`relative flex min-h-[21rem] items-center justify-center overflow-hidden md:min-h-[34rem] ${panelClassName}`}
        >
          <span
            className={`t-label absolute left-6 top-6 md:left-8 md:top-8 ${indexClassName}`}
          >
            {index}
          </span>
          <h2 id={headingId} className="sr-only">
            {name}
          </h2>
          {children}
        </div>

        <div className="flex min-h-[30rem] flex-col px-6 py-7 md:min-h-[34rem] md:border-l md:border-rule md:px-9 md:py-8">
          <div className="my-auto py-14">
            <p className="font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[0.98] tracking-[-0.055em]">
              {title}
            </p>
            <p className="t-lead mt-7 text-ink-muted">{description}</p>
          </div>

          <a
            href={href}
            className="group inline-flex w-fit items-center gap-2 font-mono text-[0.75rem] font-medium uppercase tracking-[0.08em] text-ink underline decoration-rule-strong underline-offset-4 transition-colors duration-150 hover:decoration-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/40 focus-visible:ring-offset-2"
          >
            {linkLabel}
            <span
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}

/** Product index, presented as one editorial specimen per active product. */
export default function ProductsPage() {
  return (
    <PageFrame>
      <div
        className="pb-[var(--page-content-y)]"
        style={{
          paddingInline: "var(--page-content-x)",
          paddingTop: "var(--page-content-y)",
        }}
      >
        <header className="border-b border-rule pb-6">
          <h1 className="t-page">Products</h1>
        </header>

        <ProductPanel
          index="01"
          panelClassName="bg-ink text-paper"
          indexClassName="text-paper/60"
          name="𝑒"
          title="A coding agent for your terminal."
          description="One small, fast binary. Extend it with your own tools, commands, themes, and skills."
          href={E_SOURCE_URL}
          linkLabel="Source"
        >
          <span
            aria-hidden="true"
            className="-translate-x-[0.04em] -translate-y-[0.11em] font-serif text-[clamp(14rem,31vw,27rem)] font-normal leading-[0.68] tracking-[-0.08em]"
          >
            𝑒
          </span>
        </ProductPanel>

        <ProductPanel
          index="02"
          panelClassName="bg-[#3BFFB4]"
          indexClassName="text-ink/60"
          name="Runframe"
          title="An open-source factory for your SDLC."
          description="Orchestrates fleets of coding agents across your SDLC, defined as code, on any model or harness, with humans at the checkpoints you choose."
          href={RUNFRAME_URL}
          linkLabel="Website"
        >
          <RunframeMark className="h-auto w-[clamp(10rem,20vw,16rem)]" />
        </ProductPanel>

        <ProductPanel
          index="03"
          panelClassName="bg-[#F0FB28]"
          indexClassName="text-ink/60"
          name="Diffuse"
          title="Diffuse reviews pull requests."
          description="Reviews pull requests against the systems they change, with the model of the codebase the change touches."
          href={DIFFUSE_URL}
          linkLabel="Source"
        >
          <DiffuseMark className="h-auto w-[clamp(10rem,20vw,16rem)]" />
        </ProductPanel>
      </div>
    </PageFrame>
  );
}
