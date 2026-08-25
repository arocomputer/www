/**
 * Homepage — currently just the opening statement (section 01).
 *
 * Fuller sections (research, careers, etc.) remain parked in `src/drafts/`
 * for a later pass. Blog is live under `/blog`.
 */
import { PageFrame } from "@/components/PageFrame";
import { ParticleLogo } from "@/components/ParticleLogo";

export default function Home() {
  return (
    // The homepage controls its bottom spacing and particle clipping, while
    // sharing the same header-to-content gap as the document pages.
    <PageFrame>
      {/* The particle canvas overflows its footprint. Clip it here so the
          displaced particles do not add page scroll below the fold. */}
      <section className="overflow-clip">
        <div
          className="pb-[clamp(48px,11vw,156px)]"
          style={{
            paddingInline: "var(--page-content-x)",
            paddingTop: "var(--page-content-y)",
          }}
        >
          <h1 className="t-h1 max-w-[18ch]">
            Intuitum builds software that reasons.
          </h1>
          <p className="t-lead mt-7 text-ink-muted">
            Intuitum is an applied research lab. Machines now write code faster
            than teams can confidently review it. We build Diffuse, a code
            reviewer that reasons about the whole system a change lands in, and
            Solo, a development environment that reasons about code — and the
            systems beneath them that make software legible to the machines that
            write it.
          </p>
          {/* The square footprint follows the mark and leaves room for
              displaced particles to settle without clipping. */}
          <ParticleLogo className="mx-auto mt-8 aspect-square w-full max-w-[440px] md:mt-14 md:max-w-[500px]" />
        </div>
      </section>
    </PageFrame>
  );
}
