import { ParticleLogo } from "@/components/ParticleLogo";

/**
 * Demo page for the interactive particle mark. Standalone — drop
 * <ParticleLogo /> anywhere; this page just frames it editorially.
 */
export default function ParticlePage() {
  return (
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          <section>
            <div
              className="grid pt-[clamp(56px,8vw,96px)] pb-[clamp(56px,8vw,96px)] md:grid-cols-[5rem_minmax(0,1fr)_5rem]"
              style={{ paddingInline: "clamp(20px, 3vw, 40px)" }}
            >
              <span className="t-meta mb-6 md:mb-0">02</span>
              <div>
                <h1 className="t-h1 max-w-[18ch]">The mark, in motion.</h1>
                <p className="t-lead mt-7 text-ink-muted">
                  The Intuitum mark, rendered as several thousand points. Move
                  your cursor across it — the particles scatter away and settle
                  back into place.
                </p>

                <div className="mt-12 aspect-square w-full max-w-[620px]">
                  <ParticleLogo className="h-full w-full" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
