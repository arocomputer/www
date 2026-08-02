"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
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

// The Intuitum mark — three interlocking arcs (viewBox 0 0 797 791). Sampled as
// three separate paths rather than one concatenated `d`: the arcs overlap, so a
// single subpath would let the winding rules punch the shared regions back out
// and the sampler would read them as holes.
const LOGO_PATHS = [
  "M0 520.534C0 669.909 121.04 791 270.351 791C310.6 791 348.795 782.2 383.118 766.42C290.113 723.661 225.534 629.642 225.534 520.534C227.107 409.149 291.242 316.888 383.118 274.648C348.795 258.867 310.6 250.068 270.351 250.068C212.189 250.068 158.317 268.442 114.212 297.797C45.1082 348.697 0 429.346 0 520.534Z",
  "M526.649 790.323C675.96 790.323 797 669.231 797 519.857C797 429.937 753.138 350.266 685.679 297.12C684.362 390.646 639.566 469.669 571.46 517.95C527.361 549.212 473.489 567.586 415.328 567.586C355.899 567.586 300.949 548.402 256.298 519.857C256.298 628.965 320.878 722.983 413.882 765.743C448.205 781.523 486.4 790.323 526.649 790.323Z",
  "M399.946 0C250.635 0 129.595 121.091 129.595 270.466C173.7 241.111 227.572 222.736 285.734 222.736C325.983 222.736 364.177 231.536 398.5 247.316C490.962 289.827 555.33 383 556.077 491.296C624.184 443.014 668.98 363.992 670.296 270.466C670.296 121.091 549.256 0 399.946 0Z",
];

const LOGO_W = 797;
const LOGO_H = 791;

// Paint the mark in its own resolved text colour (the wrapper inherits
// --color-ink, so this tracks the surrounding text). Read the *rendered*
// element's computed `color`, never the custom property: the property returns
// its RAW declared value, which fillStyle can't necessarily parse, whereas
// computed `color` is always a concrete rgb(). We must NOT use an unrendered
// (display:none) probe either — some engines return transparent for one, which
// paints the mark invisibly. Kept resilient on purpose: the palette is now
// plain hex, but this stays correct if the tokens ever become computed again.
function readInk(el: HTMLElement, fallback: string) {
  const c = getComputedStyle(el).color.trim();
  return c && c !== "rgba(0, 0, 0, 0)" && c !== "transparent" ? c : fallback;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getPrefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.(REDUCED_MOTION_QUERY).matches === true
  );
}

function getServerPrefersReducedMotion() {
  return false;
}

function subscribeToReducedMotion(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const motionQuery = window.matchMedia?.(REDUCED_MOTION_QUERY);
  motionQuery?.addEventListener?.("change", onStoreChange);

  return () => {
    motionQuery?.removeEventListener?.("change", onStoreChange);
  };
}

// Client-mount flag without useEffect setState (eslint react-hooks/set-state-in-effect).
// SSR + hydration read false so the static mark stays for no-JS; after hydrate
// the store flips to true and the motion path unmounts the SVG entirely.
const subscribeToClientMount = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function ParticleLogo({
  className,
  density = DENSITY_DEFAULT,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getPrefersReducedMotion,
    getServerPrefersReducedMotion,
  );
  const clientMounted = useSyncExternalStore(
    subscribeToClientMount,
    getClientMounted,
    getServerMounted,
  );
  // SSR / no-JS / reduced-motion: solid mark. Motion path after hydrate: unmount
  // it entirely (not opacity-0) so it can't flash during rain-in or become a
  // native drag ghost under the canvas.
  const showStaticMark = prefersReducedMotion || !clientMounted;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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
    let padTopLocked = false; // measured once at mount — see resize()
    let vpTopLocal = 0; // canvas-local y of the viewport's top edge (at load)
    let vh = 0; // viewport height, for the rain fall distance
    let particles: Particle[] = [];
    let raf = 0;
    let running = false; // rAF loop state — paused while the mark is offscreen
    let visible = false;
    let firstBuild = true;
    const introStart = performance.now();

    // Press-drag pointer, in CANVAS-LOCAL px. `active` only while held. f/g are
    // the decaying pointer-motion impulse that advects particles (the wake).
    const pointer = { x: -9999, y: -9999, active: false, f: 0, g: 0 };

    let inkColor = readInk(logoWrap, "#242424");

    const logoPaths = LOGO_PATHS.map((d) => new Path2D(d));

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
      for (const p of logoPaths) sctx.fill(p);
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
      const nextW = rect.width;
      const nextH = rect.height;
      const nextDpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));

      // Mobile browsers fire `resize` DURING SCROLL, because collapsing the URL
      // bar changes window.innerHeight. The wrapper is width-driven with a fixed
      // aspect ratio, so its own box is unaffected — bail out before touching any
      // geometry. Without this the field visibly jumped on every URL-bar toggle:
      // padTop below derives from rect.top, which is viewport-relative and so
      // changes with scroll, which moved the canvas AND every particle's home.
      // Desktop never showed it because there is no URL bar to collapse.
      if (padTopLocked && nextW === fpW && nextH === fpH && nextDpr === dpr) return;

      fpW = nextW;
      fpH = nextH;
      dpr = nextDpr;
      vh = window.innerHeight;

      // The canvas overflows the footprint by BLEED left/right/bottom, and
      // extends UP past the footprint to ~BLEED above the viewport top so the
      // intro rain is visible falling from the top of the screen. It's
      // absolutely positioned (in-flow), so it scrolls with the page natively —
      // no drift; the section's overflow-clip trims the parts above/below.
      //
      // Measured ONCE, at mount. It exists only to let the intro rain start
      // offscreen, which is a one-time concern, and freezing it is what keeps
      // canvas geometry independent of scroll position from here on.
      if (!padTopLocked) {
        padTop = Math.max(BLEED, rect.top + BLEED);
        vpTopLocal = padTop - rect.top; // where the viewport top lands, canvas-local
        padTopLocked = true;
      }
      cw = fpW + BLEED * 2;
      ch = padTop + fpH + BLEED;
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
      inkColor = readInk(logoWrap, "#242424");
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

    // Re-read the mark's ink if --color-ink ever changes at runtime. The mark is
    // JS-painted, so unlike the CSS-driven text it won't pick up a new value on
    // its own — without this it keeps the colour it was painted with at mount.
    // The site is light-only today so this rarely fires, but it's cheap and it
    // keeps the mark correct if a theme (or any <html>-level restyle) returns.
    function refreshColor() {
      const next = readInk(logoWrap, "#242424");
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
    // scrolling still works everywhere else. `select-none` blocks selecting the
    // mark as an image mid-drag. The canvas is an absolutely-positioned, in-flow
    // (NOT viewport-fixed) overlay that scrolls with the page, so the mark stays
    // fixed in place with no drift on mobile.
    <div
      ref={wrapRef}
      className={`relative touch-none select-none ${className ?? ""}`}
    >
      {/* Static mark only for reduced-motion / SSR / no-JS. Unmounted once the
          particle field owns the mark — leaving it at opacity-0 still let
          browsers mint a solid drag ghost while parting the field. */}
      {showStaticMark ? (
        <Logo
          // motion-safe:hidden — hide from first CSS paint for motion users so
          // the SSR/hydration placeholder never flashes solid before unmount.
          className="pointer-events-none absolute inset-0 m-auto h-[72%] w-auto text-ink motion-safe:hidden"
          title="Intuitum mark"
        />
      ) : null}
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute ${
          prefersReducedMotion ? "opacity-0" : "opacity-100"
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
