/**
 * Homepage — currently just the opening statement (section 01).
 *
 * The rest of the site (Solo, Research, Careers, Writing, and the Research /
 * Blog / Contact pages) is parked in `src/drafts/` for a later pass, when we're
 * ready to wire it up. Nothing here links out yet.
 */
import { ParticleLogo } from "@/components/ParticleLogo";

export default function Home() {
  return (
    <main>
      <div className="mx-auto w-full lg:mx-0" style={{ maxWidth: "824px" }}>
        {/* Vertical hairlines frame the page, full height. On desktop the frame
            is a fixed width, left-anchored beside the sidebar with fixed insets,
            so the rules stay put when the window is resized. */}
        <div className="mx-[var(--page-margin)] min-h-svh border-x border-rule lg:mx-[52px]">
          <section>
            <div
              className="grid pt-[clamp(76px,11vw,156px)] pb-[clamp(76px,11vw,156px)] md:grid-cols-[5rem_minmax(0,1fr)_5rem] lg:pt-[calc(35vh_-_7.5rem)]"
              style={{ paddingInline: "clamp(20px, 3vw, 40px)" }}
            >
              <span className="t-meta mb-6 md:mb-0">01</span>
              <div>
                <h1 className="t-h1 max-w-[18ch]">
                  Intuitum builds software that reasons.
                </h1>
                <p className="t-lead mt-7 text-ink-muted">
                  Intuitum is a research company. We build Solo — a development
                  environment that reasons about code — and the systems beneath
                  it that make software legible to the machines that write it.
                </p>
                {/* Tightly framed by the mark's own 392:440 proportions and
                    centered, so it reads as a deliberate close to the section
                    rather than floating in dead horizontal space. */}
                <ParticleLogo className="mx-auto mt-14 aspect-[392/440] h-[clamp(300px,42vw,460px)]" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
