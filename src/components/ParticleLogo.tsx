"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "./Logo";

type Particle = {
  // Home position in CANVAS-LOCAL CSS px (where the particle rests to form the
  // mark). The canvas is an in-flow overlay pinned to the wrapper, so local
  // coords scroll with the page natively — no per-frame reprojection.
  hx: number;
  hy: number;
  // Current rendered position in CANVAS-LOCAL px, integrated from velocity.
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
//   • INTRO — on load the field RAINS in: every particle starts above the
//     canvas and falls under gravity, easing toward its home column, and locks
//     into place on arrival. Bottom rows land first (row-staggered delay).
//   • PRESS + DRAG — the field parts only while the pointer is HELD (pointer
//     capture). Particles within the influence radius are shoved radially away
//     with a quadratic falloff and dragged along the pointer's motion (a
//     decaying advection impulse), opening a void that heals on release.
//   • SPRING + FRICTION + SPEED CLAMP — momentum: particles spring back home,
//     damp each frame, and are capped at a max speed for a stable, viscous feel.
//
// The canvas is NOT a viewport-fixed overlay: a `position: fixed` canvas
// repainted from rAF/scroll lags the document on mobile (iOS freezes fixed
// layers and throttles rAF during momentum scroll), so the mark visibly drifts
// while scrolling. Instead the canvas is absolutely positioned inside the
// wrapper and inflated by BLEED px on every side, so it scrolls with the page
// natively AND particles flung past the mark have room before they clip.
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
const MARK_FILL = 0.72; // mark size within its footprint short side
const BLEED = 200; // px the canvas overflows the wrapper on each side (fling room)

// The Intuitum mark path (viewBox 0 0 392 440).
const LOGO_PATH =
  "M186.47 2.747C192.823 -0.915667 199.177 -0.915667 205.53 2.747L379.871 103.26C387.957 107.922 392 114.92 392 124.253V315.253C392 324.586 387.957 331.584 379.871 336.246L205.53 436.759C199.177 440.422 192.823 440.422 186.47 436.759L12.129 336.246C4.043 331.584 0 324.586 0 315.253V124.253C0 114.92 4.043 107.922 12.129 103.26L186.47 2.747ZM320.219 86.881C316.073 84.4623 311.927 84.462 307.78 86.88L201.615 148.779C197.872 150.962 194.128 150.962 190.385 148.779L84.22 86.88C80.0733 84.462 75.927 84.4623 71.781 86.881L26.638 113.214C20.8793 116.573 18 121.586 18 128.253V174.253C18 180.92 20.8837 185.925 26.651 189.269L128.349 248.237C134.116 251.581 137 256.586 137 263.253V376.253C137 382.92 139.867 387.954 145.601 391.355L189.808 417.58C193.936 420.029 198.064 420.029 202.192 417.58L246.399 391.355C252.133 387.954 255 382.92 255 376.253V263.253C255 256.586 257.884 251.581 263.651 248.237L365.349 189.269C371.116 185.925 374 180.92 374 174.253V128.253C374 121.586 371.121 116.573 365.362 113.214L320.219 86.881ZM191.131 156.811C194.377 155.106 197.623 155.106 200.869 156.811L249.423 182.323C253.141 184.276 255 187.353 255 191.553V244.953C255 249.153 253.18 252.302 249.541 254.399L200.765 282.507C197.588 284.338 194.412 284.338 191.235 282.507L142.459 254.399C138.82 252.302 137 249.153 137 244.953V191.553C137 187.353 138.859 184.276 142.577 182.323L191.131 156.811Z";

const LOGO_W = 392;
const LOGO_H = 440;

// Paint the mark in its own resolved text colour (the wrapper inherits
// --color-ink, so this tracks the theme like the surrounding text). Reading the
// custom property directly returns its RAW value — e.g. the literal
// "light-dark(#17150f, #ece7dc)" the theme tokens use — which fillStyle can't
// parse. Reading a *rendered* element's computed `color` always returns a
// concrete rgb() that already resolves light-dark()/custom props against the
// active color-scheme. We must NOT use an unrendered (display:none) probe:
// some engines (older iOS Safari) don't resolve light-dark() for it and return
// transparent, which paints the mark invisibly — the whole bug.
function readInk(el: HTMLElement, fallback: string) {
  const c = getComputedStyle(el).color.trim();
  return c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent" ? c : fallback;
}

function getPrefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

export function ParticleLogo({
  className,
  density = DENSITY_DEFAULT,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    getPrefersReducedMotion,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const reduceMotion = motionQuery?.matches ?? false;
    const syncMotionPreference = () => {
      setPrefersReducedMotion(getPrefersReducedMotion());
    };
    motionQuery?.addEventListener?.("change", syncMotionPreference);

    if (reduceMotion) {
      return () => {
        motionQuery?.removeEventListener?.("change", syncMotionPreference);
      };
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      motionQuery?.removeEventListener?.("change", syncMotionPreference);
      return;
    }

    const logoCanvas = canvas;
    const logoWrap = wrap;
    const logoCtx = ctx;

    // Integer device ratio (1 or 2), like the reference — integer canvas scaling
    // keeps the hard-square stipple crisp and grid-locked. Capped at 2 so the
    // backing store stays sane on 3x displays.
    let dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    let psize = 2; // particle square size in DEVICE px (hard, integer)
    let fpW = 0; // the mark's layout footprint (the wrapper box)
    let fpH = 0;
    let cw = 0; // canvas CSS width = footprint + BLEED on each side
    let ch = 0; // canvas CSS height = padTop + footprint + BLEED (extends up)
    let padTop = 0; // px the canvas extends ABOVE the footprint (~to the
    // viewport top) so the intro rain is visible from the top of the screen
    let vpTopLocal = 0; // canvas-local y of the viewport's top edge (at load)
    let vh = 0; // viewport height, for the rain fall distance
    let particles: Particle[] = [];
    let raf = 0;
    let running = false; // rAF loop state — paused while the mark is offscreen
    let visible = false;
    let firstBuild = true;
    let ready = false;
    const introStart = performance.now();

    // Press-drag pointer, in CANVAS-LOCAL px. `active` only while held. f/g are
    // the decaying pointer-motion impulse that advects particles (the wake).
    const pointer = { x: -9999, y: -9999, active: false, f: 0, g: 0 };

    let inkColor = readInk(logoWrap, "#17150f");

    const logoPath = new Path2D(LOGO_PATH);

    // Sample the logo path into home positions by rasterizing it to an
    // offscreen canvas and reading filled pixels on a grid. Home coords are
    // canvas-local: the mark is fit to the footprint, then shifted by BLEED so
    // it sits inside the inflated canvas.
    function buildParticles() {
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

      // First pass: collect the filled grid cells (canvas-local home coords) so
      // we can stagger the fall-in from the bottom row up.
      const cells: { hx: number; hy: number }[] = [];
      let minHy = Infinity;
      let maxHy = -Infinity;
      for (let gy = 0; gy < sample.height; gy += step) {
        for (let gx = 0; gx < sample.width; gx += step) {
          const sx = Math.floor(gx);
          const sy = Math.floor(gy);
          if (img[(sy * sample.width + sx) * 4 + 3] > 128) {
            // Shift into canvas-local space: BLEED inset on the sides, padTop
            // on top (the canvas extends further up for the rain).
            const hy = sy + padTop;
            cells.push({ hx: sx + BLEED, hy });
            if (hy < minHy) minHy = hy;
            if (hy > maxHy) maxHy = hy;
          }
        }
      }
      const span = maxHy - minHy || 1;

      const next: Particle[] = [];
      for (let i = 0; i < cells.length; i++) {
        const { hx, hy } = cells[i];
        const prev = particles[i];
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
          // Bottom rows fall first; each starts above the top of the viewport
          // (measured in canvas-local space) so the whole field rains down from
          // the top of the screen.
          const rowDelay = ((maxHy - hy) / span) * FALL_STAGGER_MS;
          next.push({
            hx,
            hy,
            x: hx,
            y: vpTopLocal - (Math.random() * vh * 0.6 + 100),
            vx: 0,
            vy: 0,
            delay: rowDelay + Math.random() * FALL_JITTER_MS,
          });
        } else {
          // New particles after the intro (e.g. mark grew): seat them at home.
          next.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, delay: 0 });
        }
      }
      particles = next;
      firstBuild = false;
    }

    function resize() {
      const rect = logoWrap.getBoundingClientRect();
      fpW = rect.width;
      fpH = rect.height;
      vh = window.innerHeight;
      // The canvas overflows the footprint by BLEED left/right/bottom, and
      // extends UP past the footprint to ~BLEED above the viewport top so the
      // intro rain is visible falling from the top of the screen. It's
      // absolutely positioned (in-flow), so it scrolls with the page natively —
      // no drift; the section's overflow-clip trims the parts above/below.
      padTop = Math.max(BLEED, rect.top + BLEED);
      vpTopLocal = padTop - rect.top; // where the viewport top lands, canvas-local
      cw = fpW + BLEED * 2;
      ch = padTop + fpH + BLEED;
      dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      psize = Math.max(1, Math.round(PARTICLE_PX * dpr));
      logoCanvas.width = Math.round(cw * dpr);
      logoCanvas.height = Math.round(ch * dpr);
      logoCanvas.style.width = `${cw}px`;
      logoCanvas.style.height = `${ch}px`;
      logoCanvas.style.left = `${-BLEED}px`;
      logoCanvas.style.top = `${-padTop}px`;
      // Draw in DEVICE px with an identity transform + smoothing off: integer
      // coords + a solid square = crisp, aliased "hard subpixel" particles.
      logoCtx.setTransform(1, 0, 0, 1, 0, 0);
      logoCtx.imageSmoothingEnabled = false;
      inkColor = readInk(logoWrap, "#17150f");
      buildParticles();
      if (visible) startLoop();
    }

    function frame() {
      logoCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
      logoCtx.fillStyle = inkColor;
      const r2 = REPEL_RADIUS * REPEL_RADIUS;
      const elapsed = performance.now() - introStart;
      let settled = true;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        // Not fallen in yet — invisible until its turn.
        if (elapsed < p.delay) {
          settled = false;
          continue;
        }

        const homeX = p.hx;
        const homeY = p.hy;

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
        if (
          Math.abs(p.x - homeX) > 0.1 ||
          Math.abs(p.y - homeY) > 0.1 ||
          Math.abs(p.vx) > 0.05 ||
          Math.abs(p.vy) > 0.05
        ) {
          settled = false;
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
      if (!ready) {
        ready = true;
        setCanvasReady(true);
      }

      const pointerMoving =
        pointer.active || Math.abs(pointer.f) > 0.05 || Math.abs(pointer.g) > 0.05;
      if (running && visible && (!settled || pointerMoving)) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function startLoop() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }
    function stopLoop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    // Press-and-drag: the field parts only while the pointer is held. The
    // wrapper is the hit area (the canvas is a pointer-events: none overlay);
    // pointer capture keeps the drag tracking after it leaves the mark. Pointer
    // coords are converted to canvas-local space at event time (accurate through
    // scroll). The wrapper's `touch-none` means a drag on the mark parts the
    // field without the page scrolling out from under it.
    function toLocal(e: PointerEvent) {
      const rect = logoCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function onPointerDown(e: PointerEvent) {
      const l = toLocal(e);
      pointer.x = l.x;
      pointer.y = l.y;
      pointer.f = 0;
      pointer.g = 0;
      pointer.active = true;
      logoWrap.setPointerCapture?.(e.pointerId);
      startLoop();
    }
    function onPointerMove(e: PointerEvent) {
      if (!pointer.active) return;
      const l = toLocal(e);
      // Accumulate the pointer's motion this frame as the advection impulse.
      pointer.f += l.x - pointer.x;
      pointer.g += l.y - pointer.y;
      pointer.x = l.x;
      pointer.y = l.y;
    }
    function release() {
      pointer.active = false;
      pointer.f = 0;
      pointer.g = 0;
    }

    // Re-read the mark's ink whenever the theme changes at runtime. The mark is
    // JS-painted, so unlike the CSS-driven text it won't pick up a new
    // --color-ink on its own — without this it keeps the colour it was painted
    // with at mount (e.g. stays near-white after a dark→light switch). Covers
    // any toggle mechanism (a class / data-attribute / inline var on <html>)
    // plus OS scheme changes while the toggle is set to "system".
    function refreshColor() {
      const next = readInk(logoWrap, "#17150f");
      if (next === inkColor) return;
      inkColor = next;
      startLoop();
    }
    const themeObserver = new MutationObserver(refreshColor);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    const schemeMq = window.matchMedia("(prefers-color-scheme: dark)");
    schemeMq.addEventListener?.("change", refreshColor);

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(logoWrap);
    window.addEventListener("resize", resize);

    logoWrap.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    // Run the rAF loop only while the mark is (near) on screen — an always-on
    // loop burns battery for a mark the user has scrolled past. The observer's
    // initial callback starts the loop when the mark is visible at mount; the
    // BLEED margin resumes it just before flung particles would re-enter view.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: `${BLEED}px` },
    );
    io.observe(logoWrap);

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      themeObserver.disconnect();
      schemeMq.removeEventListener?.("change", refreshColor);
      motionQuery?.removeEventListener?.("change", syncMotionPreference);
      window.removeEventListener("resize", resize);
      logoWrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [density, prefersReducedMotion]);

  return (
    // Wrapper is the layout footprint AND the press hit area. `relative` anchors
    // the overflowing canvas; `touch-none` stops a press-and-drag on the mark
    // from scrolling the page (the drag parts the field instead) — normal
    // scrolling still works everywhere else. The canvas is an
    // absolutely-positioned, in-flow (NOT viewport-fixed) overlay that scrolls
    // with the page, so the mark stays fixed in place with no drift on mobile.
    <div ref={wrapRef} className={`relative touch-none ${className ?? ""}`}>
      <Logo
        className={`absolute inset-0 m-auto h-[72%] w-auto text-ink transition-opacity duration-150 ${
          canvasReady && !prefersReducedMotion ? "opacity-0" : "opacity-100"
        }`}
        title={
          canvasReady && !prefersReducedMotion ? null : "Intuitum mark"
        }
      />
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute transition-opacity duration-150 ${
          canvasReady && !prefersReducedMotion ? "opacity-100" : "opacity-0"
        }`}
        style={{ imageRendering: "pixelated" }}
        aria-label={
          prefersReducedMotion
            ? undefined
            : "Intuitum mark, rendered as a field of particles — press and drag to part it"
        }
        aria-hidden={prefersReducedMotion ? true : undefined}
        role={prefersReducedMotion ? undefined : "img"}
      />
    </div>
  );
}
