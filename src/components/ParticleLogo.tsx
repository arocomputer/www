"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Home position in CSS px (where the dot rests to form the mark).
  hx: number;
  hy: number;
  // Current rendered position; eases toward home or its pushed target.
  x: number;
  y: number;
  size: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Grid pitch in CSS px — the spacing between sampled dots. */
  density?: number;
};

// Cursor displacement tuning. Every dot within REPEL_RADIUS of the pointer is
// pushed radially outward to the rim of a cleared disc — the dot's target is
// derived from its fixed HOME position relative to the cursor, so the field
// opens into a clean circular void with a crisp ring and the grid outside the
// radius stays perfectly still (no swirl, no velocity feedback). Dots ease
// toward that target and ease back home when the cursor leaves.
const DOT_RADIUS = 0.78; // dot radius in CSS px (small → airy stipple)
const REPEL_RADIUS = 68; // cursor influence radius / cleared-disc radius
const CLEAR_STRENGTH = 0.75; // <1 spreads cleared dots into a grainy ring band
const EASE = 0.18; // how fast a dot moves toward its target each frame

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
    let cssW = 0;
    let cssH = 0;
    let particles: Particle[] = [];
    let raf = 0;

    // Cursor position in canvas px; active is false when the cursor is away.
    const pointer = { x: -9999, y: -9999, active: false };

    let inkColor = readColor(logoWrap, "--color-ink", "#17150f");

    const logoPath = new Path2D(LOGO_PATH);

    // Sample the logo path into home positions by rasterizing it to an
    // offscreen canvas and reading filled pixels on a grid.
    function buildParticles() {
      // Fit the mark into the box with padding, preserving aspect ratio.
      const pad = 0.9;
      const scale = Math.min((cssW * pad) / LOGO_W, (cssH * pad) / LOGO_H);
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
            next.push({
              hx: sx,
              hy: sy,
              // Start resting at the home position so the mark renders
              // fully formed on load (no fly-in / bounce).
              x: particles[existing] ? particles[existing].x : sx,
              y: particles[existing] ? particles[existing].y : sy,
              size: DOT_RADIUS,
            });
          }
        }
      }
      particles = next;
    }

    function resize() {
      const rect = logoWrap.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      logoCanvas.width = Math.round(cssW * dpr);
      logoCanvas.height = Math.round(cssH * dpr);
      logoCanvas.style.width = `${cssW}px`;
      logoCanvas.style.height = `${cssH}px`;
      logoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkColor = readColor(logoWrap, "--color-ink", "#17150f");
      buildParticles();
    }

    function frame() {
      logoCtx.clearRect(0, 0, cssW, cssH);
      logoCtx.fillStyle = inkColor;
      const r2 = REPEL_RADIUS * REPEL_RADIUS;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Target defaults to home; the cursor remaps it when near.
        let tx = p.hx;
        let ty = p.hy;

        if (pointer.active) {
          // Vector from the cursor to this dot's HOME (fixed) position.
          const dx = p.hx - pointer.x;
          const dy = p.hy - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            const d = Math.sqrt(d2) || 0.0001;
            // Push outward toward the rim of the cleared disc. CLEAR_STRENGTH
            // < 1 spreads interior dots across a thin band (empty center,
            // grainy ring) instead of collapsing them onto one hard circle,
            // and keeps the push zero at d = R so the grid outside stays still.
            const push = (REPEL_RADIUS - d) * CLEAR_STRENGTH;
            tx = p.hx + (dx / d) * push;
            ty = p.hy + (dy / d) * push;
          }
        }

        // Ease toward the target (and back home when the cursor leaves).
        p.x += (tx - p.x) * EASE;
        p.y += (ty - p.y) * EASE;

        logoCtx.beginPath();
        logoCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        logoCtx.fill();
      }

      raf = requestAnimationFrame(frame);
    }

    // The disc opens only while the pointer is pressed (click + drag), not on
    // plain hover. Move updates the position only while held; release / leave
    // clears it so the field eases back home.
    function setPos(e: PointerEvent) {
      const rect = logoCanvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }
    function onPointerDown(e: PointerEvent) {
      setPos(e);
      pointer.active = true;
      logoCanvas.setPointerCapture?.(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (pointer.active) setPos(e);
    }
    function release() {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(logoWrap);

    logoCanvas.addEventListener("pointerdown", onPointerDown);
    logoCanvas.addEventListener("pointermove", onPointerMove);
    logoCanvas.addEventListener("pointerup", release);
    logoCanvas.addEventListener("pointercancel", release);
    logoCanvas.addEventListener("pointerleave", release);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      logoCanvas.removeEventListener("pointerdown", onPointerDown);
      logoCanvas.removeEventListener("pointermove", onPointerMove);
      logoCanvas.removeEventListener("pointerup", release);
      logoCanvas.removeEventListener("pointercancel", release);
      logoCanvas.removeEventListener("pointerleave", release);
    };
  }, [density]);

  return (
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        aria-label="Intuitum mark, rendered as a field of particles — press and drag to part it"
        role="img"
      />
    </div>
  );
}
