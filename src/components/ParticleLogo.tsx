"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Home position LOCAL to the mark's footprint (where the particle rests to
  // form the mark). The live viewport origin is added each frame so home
  // follows the wrapper as the page scrolls or reflows.
  hx: number;
  hy: number;
  // Current rendered position in VIEWPORT px, integrated from velocity.
  x: number;
  y: number;
  vx: number;
  vy: number;
  // ms after mount before this particle starts its fall-in (staggered by row).
  delay: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Grid pitch in CSS px — the spacing between sampled particles. */
  density?: number;
};

// Interaction model (rauch.com-style "hard subpixel particles"), rebuilt from
// scratch and adapted to a sampled logo instead of a geometric triangle:
//
//   • RENDER — each particle is a tiny HARD, aliased square drawn with fillRect
//     on the device-pixel grid (identity transform, image smoothing off) — the
//     crisp, stippled, subpixel look, not soft round dots.
//   • INTRO — on load the field RAINS in from just above the MARK (not the
//     whole screen, so it never falls over copy above it): each particle drops
//     under gravity, easing toward its home column, and locks into place on
//     arrival. Bottom rows fall farthest and land first (row-staggered delay).
//   • PRESS + DRAG — the field parts only while the pointer is HELD (pointer
//     capture). Particles within the influence radius are shoved radially away
//     with a quadratic falloff and dragged along the pointer's motion (a
//     decaying advection impulse), opening a void that heals on release.
//   • SPRING + FRICTION + SPEED CLAMP — momentum: particles spring back home,
//     damp each frame, and are capped at a max speed for a stable, viscous feel.
//
// Interaction constants are ABSOLUTE CSS px, matching the reference's actual
// tuning — a small fixed ~36px pocket, independent of the mark's size. Our mark
// is larger, so the pocket reads as a tight local dimple rather than scaling up
// with it. The canvas spans the whole viewport (pointer-events: none), so there
// is no box — particles never clip.
const DENSITY_DEFAULT = 2; // grid pitch in CSS px (reference: 2px)
const PARTICLE_PX = 1; // particle size in CSS px, drawn as a hard aliased square
const REPEL_RADIUS = 36; // influence / cleared-pocket radius in CSS px
const REPEL_FORCE = 2.6; // center shove in CSS px per frame (before falloff)
const ADVECT = 0.9; // how strongly the pointer's motion drags particles (× impulse)
const ADVECT_DECAY = 0.6; // pointer-motion impulse retained per frame (fades the wake)
const SPRING = 0.02; // pull back toward home — higher = stiffer, snappier return
const FRICTION = 0.86; // velocity retained per frame — higher = looser, more fluid
const GRAVITY = 2.4; // fall-in acceleration in CSS px per frame^2
const VMAX = 28; // max speed in CSS px per frame (interaction clamp)
const FALL_MS = 900; // fall-in window per particle before it hands off to physics
const FALL_STAGGER_MS = 220; // spread of the row-based fall-in delay
const FALL_JITTER_MS = 90; // random per-particle delay on top of the row stagger
const FALL_RISE = 24; // how far above the mark's top edge the rain may start (CSS px)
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

    // Integer device ratio (1 or 2), like the reference — integer canvas scaling
    // keeps the hard-square stipple crisp and grid-locked. Capped at 2 so a
    // full-viewport backing store stays sane on 3x displays.
    let dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    let psize = 2; // particle square size in DEVICE px (hard, integer)
    let vpW = 0; // render canvas = the whole viewport (no bounding box)
    let vpH = 0;
    let fpW = 0; // the mark's layout footprint (the wrapper box)
    let fpH = 0;
    let particles: Particle[] = [];
    let raf = 0;
    let firstBuild = true;
    const introStart = performance.now();

    // Press-drag pointer, in VIEWPORT px. `active` only while held. f/g are the
    // decaying pointer-motion impulse that advects particles (the wake).
    const pointer = { x: -9999, y: -9999, active: false, f: 0, g: 0 };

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
      const step = Math.max(2, density);

      // First pass: collect the filled grid cells (local home coords) so we can
      // stagger the fall-in from the bottom row up.
      const cells: { hx: number; hy: number }[] = [];
      let minHy = Infinity;
      let maxHy = -Infinity;
      for (let gy = 0; gy < sample.height; gy += step) {
        for (let gx = 0; gx < sample.width; gx += step) {
          const sx = Math.floor(gx);
          const sy = Math.floor(gy);
          if (img[(sy * sample.width + sx) * 4 + 3] > 128) {
            cells.push({ hx: sx, hy: sy });
            if (sy < minHy) minHy = sy;
            if (sy > maxHy) maxHy = sy;
          }
        }
      }
      const span = maxHy - minHy || 1;
      // Viewport y of the mark's top edge — the rain starts just above this,
      // never up in the copy above the mark.
      const markTopY = rect.top + minHy;

      const next: Particle[] = [];
      for (let i = 0; i < cells.length; i++) {
        const { hx, hy } = cells[i];
        const prev = particles[i];
        const homeX = rect.left + hx;
        const homeY = rect.top + hy;
        if (prev) {
          // Rebuild (resize/reflow): keep the particle where it is and let it
          // spring to its new home — no re-rain, no lost fall-in stagger.
          next.push({
            hx,
            hy,
            x: prev.x,
            y: prev.y,
            vx: prev.vx,
            vy: prev.vy,
            delay: prev.delay,
          });
        } else if (firstBuild) {
          // Localized rain: start above this particle's home, but clamp so the
          // highest start sits just over the mark's top edge — the field rains
          // into the mark without ever spilling onto the copy above it. Bottom
          // rows fall farthest and land first (row-staggered delay).
          const rowDelay = ((maxHy - hy) / span) * FALL_STAGGER_MS;
          const startY = Math.max(
            markTopY - FALL_RISE,
            homeY - (Math.random() * fpH + FALL_RISE),
          );
          next.push({
            hx,
            hy,
            x: homeX,
            y: startY,
            vx: 0,
            vy: 0,
            delay: rowDelay + Math.random() * FALL_JITTER_MS,
          });
        } else {
          // New particles after the intro (e.g. mark grew): seat them at home.
          next.push({ hx, hy, x: homeX, y: homeY, vx: 0, vy: 0, delay: 0 });
        }
      }
      particles = next;
      firstBuild = false;
    }

    function resize() {
      const rect = logoWrap.getBoundingClientRect();
      fpW = rect.width;
      fpH = rect.height;
      // The render canvas fills the ENTIRE viewport — no box around the mark.
      vpW = window.innerWidth;
      vpH = window.innerHeight;
      dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      psize = Math.max(1, Math.round(PARTICLE_PX * dpr));
      logoCanvas.width = Math.round(vpW * dpr);
      logoCanvas.height = Math.round(vpH * dpr);
      logoCanvas.style.width = `${vpW}px`;
      logoCanvas.style.height = `${vpH}px`;
      // Draw in DEVICE px with an identity transform + smoothing off: integer
      // coords + a solid square = crisp, aliased "hard subpixel" particles.
      logoCtx.setTransform(1, 0, 0, 1, 0, 0);
      logoCtx.imageSmoothingEnabled = false;
      inkColor = readColor(logoWrap, "--color-ink", "#17150f");
      buildParticles();
      if (reduceMotion) drawStatic();
    }

    function frame() {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.fillStyle = inkColor;
      const r2 = REPEL_RADIUS * REPEL_RADIUS;
      const elapsed = performance.now() - introStart;

      // Live viewport origin of the mark — read once per frame so the field
      // stays anchored to the wrapper through scroll and reflow.
      const rect = logoWrap.getBoundingClientRect();
      const ox = rect.left;
      const oy = rect.top;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Not fallen in yet — invisible until its turn.
        if (elapsed < p.delay) continue;

        const homeX = ox + p.hx;
        const homeY = oy + p.hy;

        if (p.y < homeY - 1 && elapsed < p.delay + FALL_MS) {
          // Fall-in: gravity down, ease toward the home column, lock on arrival.
          p.vy += GRAVITY;
          p.vx += (homeX - p.x) * SPRING;
          p.vx *= FRICTION;
          p.x += p.vx;
          p.y += p.vy;
          if (p.y >= homeY) {
            p.x = homeX;
            p.y = homeY;
            p.vx = 0;
            p.vy = 0;
          }
        } else {
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2) {
              const d = Math.sqrt(d2) || 0.0001;
              const t = 1 - d / REPEL_RADIUS;
              const q = t * t; // quadratic falloff
              // Radial shove away from the pointer.
              p.vx += (dx / d) * q * REPEL_FORCE;
              p.vy += (dy / d) * q * REPEL_FORCE;
              // Advection: drag along the pointer's recent motion.
              p.vx += pointer.f * q * ADVECT;
              p.vy += pointer.g * q * ADVECT;
            } else {
              p.vx += (homeX - p.x) * SPRING;
              p.vy += (homeY - p.y) * SPRING;
            }
          } else {
            p.vx += (homeX - p.x) * SPRING;
            p.vy += (homeY - p.y) * SPRING;
          }
          p.vx *= FRICTION;
          p.vy *= FRICTION;
          // Clamp speed for a stable, viscous settle.
          const sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
          if (sp > VMAX) {
            p.vx = (p.vx / sp) * VMAX;
            p.vy = (p.vy / sp) * VMAX;
          }
          p.x += p.vx;
          p.y += p.vy;
        }

        // Hard square snapped to the CSS-pixel grid (round the CSS position,
        // then scale) — integer device coords, no AA, grid-locked stipple.
        logoCtx.fillRect(
          Math.round(p.x) * dpr,
          Math.round(p.y) * dpr,
          psize,
          psize,
        );
      }

      // The pointer-motion impulse fades, so the wake decays after a fast drag.
      pointer.f *= ADVECT_DECAY;
      pointer.g *= ADVECT_DECAY;
      raf = requestAnimationFrame(frame);
    }

    // Reduced motion: render the mark once, fully formed, no intro/interaction.
    function drawStatic() {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.fillStyle = inkColor;
      const rect = logoWrap.getBoundingClientRect();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        logoCtx.fillRect(
          Math.round(rect.left + p.hx) * dpr,
          Math.round(rect.top + p.hy) * dpr,
          psize,
          psize,
        );
      }
    }

    // Press-and-drag: the field parts only while the pointer is held. The
    // wrapper is the hit area (the canvas is a pointer-events: none overlay);
    // pointer capture keeps the drag tracking after it leaves the mark. On touch
    // the wrapper's `touch-none` locks page scroll for the duration of the press.
    function onPointerDown(e: PointerEvent) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.f = 0;
      pointer.g = 0;
      pointer.active = true;
      logoWrap.setPointerCapture?.(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (!pointer.active) return;
      // Accumulate the pointer's motion this frame as the advection impulse.
      pointer.f += e.clientX - pointer.x;
      pointer.g += e.clientY - pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }
    function release() {
      pointer.active = false;
      pointer.f = 0;
      pointer.g = 0;
    }

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(logoWrap);
    window.addEventListener("resize", resize);

    if (reduceMotion) {
      drawStatic();
      const redraw = () => drawStatic();
      window.addEventListener("scroll", redraw, { passive: true });
      return () => {
        ro.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", redraw);
      };
    }

    logoWrap.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", resize);
      logoWrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [density]);

  return (
    // Wrapper is the layout footprint AND the press hit area. `touch-none` locks
    // page scroll while the mark is pressed on touch. The canvas is a fixed,
    // viewport-wide, pointer-events: none overlay with pixelated scaling.
    <div ref={wrapRef} className={`touch-none ${className ?? ""}`}>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0"
        style={{ imageRendering: "pixelated" }}
        aria-label="Intuitum mark, rendered as a field of particles — press and drag to part it"
        role="img"
      />
    </div>
  );
}
