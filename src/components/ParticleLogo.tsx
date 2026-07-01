"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Home position LOCAL to the mark's footprint (where the dot rests to form
  // the mark). The live viewport origin is added each frame, so home follows
  // the wrapper as the page scrolls or reflows.
  hx: number;
  hy: number;
  // Current rendered position in VIEWPORT px, integrated from velocity each frame.
  x: number;
  y: number;
  // Velocity in CSS px/frame — gives the field inertia so displaced particles
  // overshoot and settle rather than snapping.
  vx: number;
  vy: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Grid pitch in CSS px — the spacing between sampled particles. */
  density?: number;
};

// Interaction model (rauch.com-style "hard subpixel particles"):
// The mark is a field of tiny HARD, aliased squares — drawn with fillRect on the
// device-pixel grid (no anti-aliasing), which is what gives the crisp, stippled,
// "subpixel" look rather than soft round dots. Every particle is a mass on a
// spring anchored to its HOME slot. As the CURSOR MOVES across the field (plain
// hover — no press), three things act on a particle within the influence radius:
//
//   1. REPEL — a radial shove away from the cursor with a linear falloff, so a
//      moving cursor opens a clean void that heals behind it.
//   2. ADVECT — particles are dragged along the cursor's motion, so a fast sweep
//      peels a fluid wake off the field.
//   3. SPRING + FRICTION — momentum: the field overshoots slightly and settles
//      in a viscous reflow back to the mark.
//
// Push geometry scales with the mark (fractions of the footprint short side) so
// the feel is identical on every viewport. The canvas spans the whole viewport
// (pointer-events: none), so there is no box — particles are never clipped.
const DENSITY_DEFAULT = 3; // grid pitch in CSS px (smaller = denser stipple)
const PARTICLE_PX = 1.15; // particle size in CSS px, drawn as a hard aliased square
const REPEL_RADIUS_FRAC = 0.42; // influence radius as a fraction of the footprint short side
const REPEL_GAIN = 1.35; // how far the cursor clears the field (× radius) at its center
const ADVECT = 0.12; // how strongly a moving cursor drags particles along (wake)
const SPRING = 0.08; // pull back toward home — higher = stiffer, snappier return
const FRICTION = 0.85; // velocity retained per frame — higher = longer, more viscous wake
const POINTER_EASE = 0.3; // how fast the influence point chases the raw cursor
const MARK_FILL = 0.72; // mark size within its footprint short side

// The Intuitum mark path (viewBox 0 0 392 440).
const LOGO_PATH =
  "M186.47 2.747C192.823 -0.915667 199.177 -0.915667 205.53 2.747L379.871 103.26C387.957 107.922 392 114.92 392 124.253V315.253C392 324.586 387.957 331.584 379.871 336.246L205.53 436.759C199.177 440.422 192.823 440.422 186.47 436.759L12.129 336.246C4.043 331.584 0 324.586 0 315.253V124.253C0 114.92 4.043 107.922 12.129 103.26L186.47 2.747ZM320.219 86.881C316.073 84.4623 311.927 84.462 307.78 86.88L201.615 148.779C197.872 150.962 194.128 150.962 190.385 148.779L84.22 86.88C80.0733 84.462 75.927 84.4623 71.781 86.881L26.638 113.214C20.8793 116.573 18 121.586 18 128.253V174.253C18 180.92 20.8837 185.925 26.651 189.269L128.349 248.237C134.116 251.581 137 256.586 137 263.253V376.253C137 382.92 139.867 387.954 145.601 391.355L189.808 417.58C193.936 420.029 198.064 420.029 202.192 417.58L246.399 391.355C252.133 387.954 255 382.92 255 376.253V263.253C255 256.586 257.884 251.581 263.651 248.237L365.349 189.269C371.116 185.925 374 180.92 374 174.253V128.253C374 121.586 371.121 116.573 365.362 113.214L320.219 86.881ZM191.131 156.811C194.377 155.106 197.623 155.106 200.869 156.811L249.423 182.323C253.141 184.276 255 187.353 255 191.553V244.953C255 249.153 253.18 252.302 249.541 254.399L200.765 282.507C197.588 284.338 194.412 284.338 191.235 282.507L142.459 254.399C138.82 252.302 137 249.153 137 244.953V191.553C137 187.353 138.859 184.276 142.577 182.323L191.131 156.811Z";

const LOGO_W = 392;
const LOGO_H = 440;

function readColor(el: HTMLElement, varName: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(varName).trim();
  return v || fallback;
}

export function ParticleLogo({
  className,
  density = DENSITY_DEFAULT,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const logoCanvas = canvas;
    const logoWrap = wrap;
    const logoCtx = ctx;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let psize = 2; // particle square size in DEVICE px (hard, integer)
    let vpW = 0; // render canvas = the whole viewport (no bounding box)
    let vpH = 0;
    let fpW = 0; // the mark's layout footprint (the wrapper box)
    let fpH = 0;
    let particles: Particle[] = [];
    let raf = 0;
    // Push geometry, derived from the footprint short side in resize() so the
    // interaction scales identically on every viewport.
    let repelRadius = 0;
    let repelForce = 0;

    // Raw cursor (rx/ry) and the eased influence point (x/y) that trails it,
    // both in VIEWPORT px. `active` is false when the cursor has left the window
    // (or a touch ended); the field then springs home.
    const pointer = { x: -9999, y: -9999, rx: -9999, ry: -9999, active: false };

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let inkColor = readColor(logoWrap, "--color-ink", "#17150f");

    const logoPath = new Path2D(LOGO_PATH);

    // Sample the logo path into home positions by rasterizing it to an
    // offscreen canvas and reading filled pixels on a grid.
    function buildParticles() {
      const rect = logoWrap.getBoundingClientRect();
      // Fit the mark to MARK_FILL of its footprint and center it in that box.
      // Home positions are LOCAL to the footprint (0..fpW, 0..fpH); the current
      // viewport origin is added when seating a fresh particle, and again each
      // frame, so the field stays anchored to the wrapper with no bounding canvas.
      const scale = Math.min(
        (fpW * MARK_FILL) / LOGO_W,
        (fpH * MARK_FILL) / LOGO_H,
      );
      const drawW = LOGO_W * scale;
      const drawH = LOGO_H * scale;
      const offsetX = (fpW - drawW) / 2;
      const offsetY = (fpH - drawH) / 2;

      const sample = document.createElement("canvas");
      sample.width = Math.max(1, Math.round(fpW));
      sample.height = Math.max(1, Math.round(fpH));
      const sctx = sample.getContext("2d");
      if (!sctx) return;

      sctx.save();
      sctx.translate(offsetX, offsetY);
      sctx.scale(scale, scale);
      sctx.fillStyle = "#000";
      sctx.fill(logoPath);
      sctx.restore();

      const img = sctx.getImageData(0, 0, sample.width, sample.height).data;
      const next: Particle[] = [];
      const step = Math.max(2, density);

      for (let gy = 0; gy < sample.height; gy += step) {
        for (let gx = 0; gx < sample.width; gx += step) {
          const sx = Math.floor(gx);
          const sy = Math.floor(gy);
          const alpha = img[(sy * sample.width + sx) * 4 + 3];
          if (alpha > 128) {
            const existing = next.length;
            const prev = particles[existing];
            next.push({
              hx: sx,
              hy: sy,
              // Start resting at the viewport home so the mark renders fully
              // formed on load (no fly-in). Home is local, so seat the particle
              // at the wrapper's current on-screen origin.
              x: prev ? prev.x : rect.left + sx,
              y: prev ? prev.y : rect.top + sy,
              vx: prev ? prev.vx : 0,
              vy: prev ? prev.vy : 0,
            });
          }
        }
      }
      particles = next;
    }

    function resize() {
      const rect = logoWrap.getBoundingClientRect();
      fpW = rect.width;
      fpH = rect.height;
      // The render canvas fills the ENTIRE viewport — no box around the mark, so
      // particles can travel anywhere on screen without being clipped at an edge.
      vpW = window.innerWidth;
      vpH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      psize = Math.max(1, Math.round(PARTICLE_PX * dpr));
      logoCanvas.width = Math.round(vpW * dpr);
      logoCanvas.height = Math.round(vpH * dpr);
      logoCanvas.style.width = `${vpW}px`;
      logoCanvas.style.height = `${vpH}px`;
      // Draw in DEVICE px with an identity transform: integer coordinates + a
      // solid square = crisp, aliased, "hard subpixel" particles (no AA halo).
      logoCtx.setTransform(1, 0, 0, 1, 0, 0);
      inkColor = readColor(logoWrap, "--color-ink", "#17150f");
      // Scale the push to the FOOTPRINT short side so the feel is identical on
      // every viewport. repelForce sets a particle's steady offset near the
      // cursor to ~REPEL_GAIN·radius, clearing a clean void.
      const unit = Math.min(fpW, fpH);
      repelRadius = unit * REPEL_RADIUS_FRAC;
      repelForce = repelRadius * SPRING * REPEL_GAIN;
      buildParticles();
      if (reduceMotion) drawStatic();
    }

    function frame() {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.fillStyle = inkColor;
      const r2 = repelRadius * repelRadius;

      // Live viewport origin of the mark — read once per frame so the field
      // stays anchored to the wrapper through scroll and reflow.
      const rect = logoWrap.getBoundingClientRect();
      const ox = rect.left;
      const oy = rect.top;

      // The influence point trails the raw cursor; its per-frame delta is the
      // cursor velocity we advect particles with (drives the fluid wake).
      let pvx = 0;
      let pvy = 0;
      if (pointer.active) {
        const prevX = pointer.x;
        const prevY = pointer.y;
        pointer.x += (pointer.rx - pointer.x) * POINTER_EASE;
        pointer.y += (pointer.ry - pointer.y) * POINTER_EASE;
        pvx = pointer.x - prevX;
        pvy = pointer.y - prevY;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Everything is measured against the particle's LIVE position, so the
        // field is physically parted rather than punched through fixed slots.
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 0.0001;
            const falloff = 1 - d / repelRadius;
            // Radial shove away from the cursor: opens a void that heals behind.
            const force = falloff * repelForce;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
            // Advection: drag along with the cursor's motion (fluid wake).
            p.vx += pvx * ADVECT * falloff;
            p.vy += pvy * ADVECT * falloff;
          }
        }

        // Spring back toward the live viewport home, then damp — the two together
        // give the slightly overshooting, viscous settle.
        p.vx += (ox + p.hx - p.x) * SPRING;
        p.vy += (oy + p.hy - p.y) * SPRING;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;

        // Hard square on the device-pixel grid — integer coords, no AA.
        logoCtx.fillRect(
          Math.round(p.x * dpr),
          Math.round(p.y * dpr),
          psize,
          psize,
        );
      }

      raf = requestAnimationFrame(frame);
    }

    // Reduced motion: render the mark once, fully formed, and skip the loop and
    // all cursor interaction. Drawn at the wrapper's live on-screen origin so a
    // scroll/resize redraw keeps it seated on the mark.
    function drawStatic() {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.fillStyle = inkColor;
      const rect = logoWrap.getBoundingClientRect();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        logoCtx.fillRect(
          Math.round((rect.left + p.hx) * dpr),
          Math.round((rect.top + p.hy) * dpr),
          psize,
          psize,
        );
      }
    }

    // The field reacts to plain cursor MOVEMENT anywhere on the page (no press),
    // rauch.com style. We listen on the window because the render canvas is a
    // pointer-events: none overlay; particles only exist at the mark, so only a
    // cursor passing near it is felt. Coordinates are viewport px (clientX/Y).
    function onPointerMove(e: PointerEvent) {
      pointer.rx = e.clientX;
      pointer.ry = e.clientY;
      if (!pointer.active) {
        // Seed the trailing point where the cursor entered so the field doesn't
        // sweep in from a stale spot on the first frame.
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    }
    function release() {
      pointer.active = false;
      pointer.rx = -9999;
      pointer.ry = -9999;
    }
    // Cursor left the window entirely (relatedTarget null) → let the field heal.
    function onPointerOut(e: PointerEvent) {
      if (!e.relatedTarget) release();
    }
    // A touch/pen press ending should release; a mouse click should not.
    function onPointerUp(e: PointerEvent) {
      if (e.pointerType !== "mouse") release();
    }

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(logoWrap);
    window.addEventListener("resize", resize);

    if (reduceMotion) {
      drawStatic();
      // No animation loop, so track the page ourselves to keep the static mark
      // seated on the wrapper as it scrolls.
      const redraw = () => drawStatic();
      window.addEventListener("scroll", redraw, { passive: true });
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", redraw);
      };
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("blur", release);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", release);
    };
  }, [density]);

  return (
    // Wrapper is the layout footprint (it reserves the mark's space and is the
    // measurement box). The canvas is a fixed, viewport-wide, pointer-events:
    // none overlay with pixelated scaling — hard subpixel particles, no box.
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0"
        style={{ imageRendering: "pixelated" }}
        aria-label="Intuitum mark, rendered as a field of particles that part around the cursor"
        role="img"
      />
    </div>
  );
}
