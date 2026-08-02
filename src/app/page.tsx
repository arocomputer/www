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
    // Unpadded frame: the homepage manages its own interior — the mark's
    // decorative particle bleed needs overflow-clip here, not the prose clip.
    <PageFrame>
      {/* overflow-clip contains the mark's decorative particle bleed: its
          canvas overflows its footprint, and clipping here keeps that bleed
          from adding page scroll below the fold. */}
      <section className="overflow-clip">
        <div
          className="grid pt-[clamp(28px,6vw,156px)] pb-[clamp(48px,11vw,156px)] md:grid-cols-[5rem_minmax(0,1fr)_5rem] lg:pt-[calc(35vh_-_7.5rem)]"
          style={{ paddingInline: "clamp(20px, 3vw, 40px)" }}
        >
          <span className="t-meta mb-6 md:mb-0">01</span>
          <div>
            <h1 className="t-h1 max-w-[18ch]">
              Intuitum builds software that reasons.
            </h1>
            <p className="t-lead mt-7 text-ink-muted">
              Intuitum is an applied research lab. Machines now write code
              faster than teams can confidently review it. We build Diffuse, a
              code reviewer that reasons about the whole system a change lands
              in, and Solo, a development environment that reasons about code —
              and the systems beneath them that make software legible to the
              machines that write it.
            </p>
            {/* Width-driven and centered: the box fills the column up to a
                cap and shrinks with it on narrow phones, so it never spills
                past the frame rules. The mark keeps its 797:791 proportions;
                ParticleLogo insets it, leaving room for dots to be pushed
                out without clipping. */}
            <ParticleLogo className="mx-auto mt-8 aspect-[797/791] w-full max-w-[440px] md:mt-14 md:max-w-[500px]" />
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
