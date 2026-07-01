"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Home position in CSS px (where the dot rests to form the mark).
  hx: number;
  hy: number;
  // Current rendered position, integrated from velocity each frame.
  x: number;
  y: number;
  // Velocity in CSS px/frame — gives the field inertia so pushed dots
  // overshoot and settle rather than snapping.
  vx: number;
  vy: number;
  size: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Grid pitch in CSS px — the spacing between sampled dots. */
  density?: number;
};

// Particle behaviour — a spring–damper fluid, modeled on the reference clip.
// Each dot is a mass on a spring anchored to its HOME position. While the pointer
// is held down, three things act on a dot inside the influence disc:
//
//   1. CLEAR — a radial push whose strength is tuned (repelForce = SPRING ·
//      repelRadius · CLEAR_STRENGTH) so a dot's steady offset is CLEAR_STRENGTH ·
//      (repelRadius − d). That maps the whole interior of the disc outward onto a
//      thin band at the rim: a clean circular VOID with the displaced dots piled
//      into a denser RING — mass is shoved aside, not faded out.
//   2. ADVECT — dots are dragged along the pointer's motion, so a quick drag
//      pulls a comet-tail/plume out of the field that then flows back.
//   3. SPRING + FRICTION — momentum: the field overshoots and settles in a fluid,
//      viscous reflow rather than snapping.
//
// Push geometry is expressed as FRACTIONS of the mark's FOOTPRINT short side so
// it scales with the mark on every viewport. The render canvas is larger than
// the footprint (OVERFLOW_FRAC) and overflows it with pointer-events: none, so
// particles can fly out with no visible clip boundary anywhere around the mark.
const DOT_RADIUS = 0.82; // dot radius in CSS px (small → airy stipple)
const REPEL_RADIUS_FRAC = 0.26; // cleared-void radius as a fraction of the footprint short side
const CLEAR_STRENGTH = 0.9; // <1 spreads pushed dots into a grainy ring band vs one hard circle
const ADVECT = 0.16; // how strongly a moving pointer drags dots along (comet tails)
const SPRING = 0.06; // pull back toward home — higher = stiffer, snappier return
const FRICTION = 0.88; // velocity retained per frame — higher = longer, more viscous tails
const POINTER_EASE = 0.22; // how fast the influence point chases the raw pointer
const MARK_FILL = 0.72; // mark size within its footprint short side
const OVERFLOW_FRAC = 0.34; // render canvas overflow beyond the footprint, each side (particle headroom)

// The Intuitum mark path (viewBox 0 0 392 440).
const LOGO_PATH =
  "M186.47 2.747C192.823 -0.915667 199.177 -0.915667 205.53 2.747L379.871 103.26C387.957 107.922 392 114.92 392 124.253V315.253C392 324.586 387.957 331.584 379.871 336.246L205.53 436.759C199.177 440.422 192.823 440.422 186.47 436.759L12.129 336.246C4.043 331.584 0 324.586 0 315.253V124.253C0 114.92 4.043 107.922 12.129 103.26L186.47 2.747ZM320.219 86.881C316.073 84.4623 311.927 84.462 307.78 86.88L201.615 148.779C197.872 150.962 194.128 150.962 190.385 148.779L84.22 86.88C80.0733 84.462 75.927 84.4623 71.781 86.881L26.638 113.214C20.8793 116.573 18 121.586 18 128.253V174.253C18 180.92 20.8837 185.925 26.651 189.269L128.349 248.237C134.116 251.581 137 256.586 137 263.253V376.253C137 382.92 139.867 387.954 145.601 391.355L189.808 417.58C193.936 420.029 198.064 420.029 202.192 417.58L246.399 391.355C252.133 387.954 255 382.92 255 376.253V263.253C255 256.586 257.884 251.581 263.651 248.237L365.349 189.269C371.116 185.925 374 180.92 374 174.253V128.253C374 121.586 371.121 116.573 365.362 113.214L320.219 86.881ZM191.131 156.811C194.377 155.106 197.623 155.106 200.869 156.811L249.423 182.323C253.141 184.276 255 187.353 255 191.553V244.953C255 249.153 253.18 252.302 249.541 254.399L200.765 282.507C197.588 284.338 194.412 284.338 191.235 282.507L142.459 254.399C138.82 252.302 137 249.153 137 244.953V191.553C137 187.353 138.859 184.276 142.577 182.323L191.131 156.811Z";

const LOGO_W = 392;
const LOGO_H = 440;

function readColor(el: HTMLElement, varName: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(varName).trim();
  return v || fallback;
}

export function ParticleLogo({ className, density = 3.4 }: ParticleLogoProps) {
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
    let cssW = 0; // render canvas size (footprint + overflow margin)
    let cssH = 0;
    let fpW = 0; // the mark's layout footprint (the wrapper box)
    let fpH = 0;
    let particles: Particle[] = [];
    let raf = 0;
    // Push geometry, derived from the box size in resize() so the interaction
    // scales identically on every viewport.
    let repelRadius = 0;
    let repelForce = 0;

    // Raw cursor (rx/ry) and the eased influence point (x/y) that trails it.
    // `active` is false when the cursor is away; the field then springs home.
    const pointer = { x: -9999, y: -9999, rx: -9999, ry: -9999, active: false };

    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let inkColor = readColor(logoWrap, "--color-ink", "#17150f");

    const logoPath = new Path2D(LOGO_PATH);

    // Sample the logo path into home positions by rasterizing it to an
    // offscreen canvas and reading filled pixels on a grid.
    function buildParticles() {
      // Fit the mark to MARK_FILL of its FOOTPRINT, then center it inside the
      // larger render canvas. The surrounding canvas margin is pure headroom the
      // particles fly into — there's no visible clip boundary around the mark.
      const scale = Math.min(
        (fpW * MARK_FILL) / LOGO_W,
        (fpH * MARK_FILL) / LOGO_H,
      );
      const drawW = LOGO_W * scale;
      const drawH = LOGO_H * scale;
      const offsetX = (cssW - drawW) / 2;
      const offsetY = (cssH - drawH) / 2;

      const sample = document.createElement("canvas");
      sample.width = Math.max(1, Math.round(cssW));
      sample.height = Math.max(1, Math.round(cssH));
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
              // Start resting at the home position so the mark renders
              // fully formed on load (no fly-in / bounce).
              x: prev ? prev.x : sx,
              y: prev ? prev.y : sy,
              vx: prev ? prev.vx : 0,
              vy: prev ? prev.vy : 0,
              size: DOT_RADIUS,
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
      // The render canvas overflows the footprint on every side so pushed dots
      // have room to travel past the mark without being clipped.
      const margin = Math.min(fpW, fpH) * OVERFLOW_FRAC;
      cssW = fpW + margin * 2;
      cssH = fpH + margin * 2;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      logoCanvas.width = Math.round(cssW * dpr);
      logoCanvas.height = Math.round(cssH * dpr);
      logoCanvas.style.width = `${cssW}px`;
      logoCanvas.style.height = `${cssH}px`;
      // Center the oversized canvas on the footprint (it spills out equally).
      logoCanvas.style.left = `${-margin}px`;
      logoCanvas.style.top = `${-margin}px`;
      logoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkColor = readColor(logoWrap, "--color-ink", "#17150f");
      // Scale the push to the FOOTPRINT (not the padded canvas) so the feel is
      // unchanged. repelForce sets a dot's steady offset to CLEAR_STRENGTH·
      // (repelRadius − d) — the interior clears onto the rim.
      const unit = Math.min(fpW, fpH);
      repelRadius = unit * REPEL_RADIUS_FRAC;
      repelForce = repelRadius * CLEAR_STRENGTH * SPRING;
      buildParticles();
    }

    function frame() {
      logoCtx.clearRect(0, 0, cssW, cssH);
      logoCtx.fillStyle = inkColor;
      const r2 = repelRadius * repelRadius;

      // The influence point trails the raw pointer; its per-frame delta is the
      // pointer velocity we advect dots with (drives the comet tails).
      let pvx = 0;
      let pvy = 0;
      if (pointer.active) {
        const ox = pointer.x;
        const oy = pointer.y;
        pointer.x += (pointer.rx - pointer.x) * POINTER_EASE;
        pointer.y += (pointer.ry - pointer.y) * POINTER_EASE;
        pvx = pointer.x - ox;
        pvy = pointer.y - oy;
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Everything is measured against the dot's LIVE position, so the field is
        // physically parted rather than punched through fixed home slots.
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 0.0001;
            const falloff = 1 - d / repelRadius;
            // Radial clear: pushes the interior out onto the rim (void + ring).
            const force = falloff * repelForce;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
            // Advection: drag the dot along with the pointer's motion so a fast
            // drag peels a plume off the field.
            p.vx += pvx * ADVECT * falloff;
            p.vy += pvy * ADVECT * falloff;
          }
        }

        // Spring back toward home, then damp — the two together give the
        // slightly overshooting, viscous settle.
        p.vx += (p.hx - p.x) * SPRING;
        p.vy += (p.hy - p.y) * SPRING;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;

        logoCtx.beginPath();
        logoCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        logoCtx.fill();
      }

      raf = requestAnimationFrame(frame);
    }

    // Reduced motion: render the mark once, fully formed, and skip the loop and
    // all pointer interaction.
    function drawStatic() {
      logoCtx.clearRect(0, 0, cssW, cssH);
      logoCtx.fillStyle = inkColor;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        logoCtx.beginPath();
        logoCtx.arc(p.hx, p.hy, p.size, 0, Math.PI * 2);
        logoCtx.fill();
      }
    }

    // Press-and-hold, rauch.com style: the field parts only while the pointer is
    // held down and dragged — plain hover does nothing. The wrapper is the hit
    // area (the render canvas is pointer-events: none so it never blocks the page
    // around it); pointer capture keeps the drag tracking even after it leaves
    // the mark, so the field follows and particles plume freely. On touch the
    // wrapper's `touch-none` locks the page scroll for the duration of the press.
    // Coordinates are mapped against the canvas rect (particle space).
    function setPos(e: PointerEvent) {
      const rect = logoCanvas.getBoundingClientRect();
      pointer.rx = e.clientX - rect.left;
      pointer.ry = e.clientY - rect.top;
    }
    function onPointerDown(e: PointerEvent) {
      setPos(e);
      // Seed the trailing point at the press so it doesn't sweep in from a
      // stale spot on the first frame.
      pointer.x = pointer.rx;
      pointer.y = pointer.ry;
      pointer.active = true;
      logoWrap.setPointerCapture?.(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (pointer.active) setPos(e);
    }
    function release() {
      pointer.active = false;
      pointer.rx = -9999;
      pointer.ry = -9999;
    }

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(logoWrap);

    if (reduceMotion) {
      drawStatic();
      return () => {
        ro.disconnect();
      };
    }

    logoWrap.addEventListener("pointerdown", onPointerDown);
    logoWrap.addEventListener("pointermove", onPointerMove);
    logoWrap.addEventListener("pointerup", release);
    logoWrap.addEventListener("pointercancel", release);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      logoWrap.removeEventListener("pointerdown", onPointerDown);
      logoWrap.removeEventListener("pointermove", onPointerMove);
      logoWrap.removeEventListener("pointerup", release);
      logoWrap.removeEventListener("pointercancel", release);
    };
  }, [density]);

  return (
    // Wrapper is the layout footprint AND the hit area. `touch-none` locks page
    // scroll while the mark is pressed on touch. The canvas is absolutely
    // positioned, larger than this box, and pointer-events: none — it spills out
    // of the wrapper (no clip) without blocking anything around it.
    <div ref={wrapRef} className={`relative touch-none ${className ?? ""}`}>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute"
        aria-label="Intuitum mark, rendered as a field of particles — press and drag to part it"
        role="img"
      />
    </div>
  );
}
