"use client";

import { useEffect, useRef } from "react";

/** The Intuitum mark path, in its native 392 x 440 viewBox. */
const LOGO_PATH =
  "M186.47 2.747C192.823 -0.915667 199.177 -0.915667 205.53 2.747L379.871 103.26C387.957 107.922 392 114.92 392 124.253V315.253C392 324.586 387.957 331.584 379.871 336.246L205.53 436.759C199.177 440.422 192.823 440.422 186.47 436.759L12.129 336.246C4.043 331.584 0 324.586 0 315.253V124.253C0 114.92 4.043 107.922 12.129 103.26L186.47 2.747ZM320.219 86.881C316.073 84.4623 311.927 84.462 307.78 86.88L201.615 148.779C197.872 150.962 194.128 150.962 190.385 148.779L84.22 86.88C80.0733 84.462 75.927 84.4623 71.781 86.881L26.638 113.214C20.8793 116.573 18 121.586 18 128.253V174.253C18 180.92 20.8837 185.925 26.651 189.269L128.349 248.237C134.116 251.581 137 256.586 137 263.253V376.253C137 382.92 139.867 387.954 145.601 391.355L189.808 417.58C193.936 420.029 198.064 420.029 202.192 417.58L246.399 391.355C252.133 387.954 255 382.92 255 376.253V263.253C255 256.586 257.884 251.581 263.651 248.237L365.349 189.269C371.116 185.925 374 180.92 374 174.253V128.253C374 121.586 371.121 116.573 365.362 113.214L320.219 86.881ZM191.131 156.811C194.377 155.106 197.623 155.106 200.869 156.811L249.423 182.323C253.141 184.276 255 187.353 255 191.553V244.953C255 249.153 253.18 252.302 249.541 254.399L200.765 282.507C197.588 284.338 194.412 284.338 191.235 282.507L142.459 254.399C138.82 252.302 137 249.153 137 244.953V191.553C137 187.353 138.859 184.276 142.577 182.323L191.131 156.811Z";

const LOGO_W = 392;
const LOGO_H = 440;

type Particle = {
  hx: number; // home x
  hy: number; // home y
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Spacing between sampled points in source px. Smaller = denser/more detail. */
  density?: number;
  /** Cursor influence radius in canvas px. */
  repelRadius?: number;
  /** Strength of the cursor push. */
  repelForce?: number;
};

function readColor(el: HTMLElement, varName: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(varName).trim();
  return v || fallback;
}

export function ParticleLogo({
  className,
  density = 5,
  repelRadius = 110,
  repelForce = 0.9,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cssW = 0;
    let cssH = 0;
    let particles: Particle[] = [];
    let raf = 0;

    // Pointer in CSS px relative to canvas. Off-screen by default.
    const pointer = { x: -9999, y: -9999, active: false };

    let inkColor = readColor(wrap, "--color-ink", "#17150f");
    let accentColor = readColor(wrap, "--color-accent", "#b54a2e");

    // Sampling transform from logo space -> canvas CSS space, kept so we can
    // map sampled pixels back to layout coordinates.
    let scale = 1;
    let offX = 0;
    let offY = 0;

    function buildParticles() {
      // Offscreen canvas to rasterize the mark and read filled pixels.
      const sampler = document.createElement("canvas");
      const sctx = sampler.getContext("2d");
      if (!sctx) return;

      // Fit the logo into the canvas with padding, preserving aspect ratio.
      const pad = 0.86;
      scale = Math.min((cssW * pad) / LOGO_W, (cssH * pad) / LOGO_H);
      const drawW = LOGO_W * scale;
      const drawH = LOGO_H * scale;
      offX = (cssW - drawW) / 2;
      offY = (cssH - drawH) / 2;

      sampler.width = Math.ceil(cssW);
      sampler.height = Math.ceil(cssH);
      sctx.clearRect(0, 0, sampler.width, sampler.height);
      sctx.save();
      sctx.translate(offX, offY);
      sctx.scale(scale, scale);
      sctx.fillStyle = "#000";
      sctx.fill(new Path2D(LOGO_PATH), "evenodd");
      sctx.restore();

      const img = sctx.getImageData(0, 0, sampler.width, sampler.height).data;
      const step = Math.max(2, Math.round(density));
      const next: Particle[] = [];

      for (let y = 0; y < sampler.height; y += step) {
        for (let x = 0; x < sampler.width; x += step) {
          const alpha = img[(y * sampler.width + x) * 4 + 3];
          if (alpha > 128) {
            // Tiny jitter so the grid never looks mechanical.
            const jx = (Math.random() - 0.5) * step * 0.5;
            const jy = (Math.random() - 0.5) * step * 0.5;
            const hx = x + jx;
            const hy = y + jy;
            const existing = particles[next.length];
            next.push({
              hx,
              hy,
              // Reuse prior position on resize for a smooth transition;
              // otherwise scatter in from a random spot.
              x: existing ? existing.x : Math.random() * cssW,
              y: existing ? existing.y : Math.random() * cssH,
              vx: 0,
              vy: 0,
              size: 0.8 + Math.random() * 0.9,
            });
          }
        }
      }
      particles = next;
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      inkColor = readColor(wrap, "--color-ink", "#17150f");
      accentColor = readColor(wrap, "--color-accent", "#b54a2e");
      buildParticles();
    }

    function frame() {
      ctx.clearRect(0, 0, cssW, cssH);

      const r2 = repelRadius * repelRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Spring back toward home.
        const sx = (p.hx - p.x) * 0.06;
        const sy = (p.hy - p.y) * 0.06;
        p.vx += sx;
        p.vy += sy;

        // Cursor repulsion.
        let near = 0;
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / repelRadius) * repelForce;
            p.vx += (dx / d) * f * 14;
            p.vy += (dy / d) * f * 14;
            near = 1 - d / repelRadius;
          }
        }

        // Friction.
        p.vx *= 0.86;
        p.vy *= 0.86;
        p.x += p.vx;
        p.y += p.vy;

        if (near > 0.02) {
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = Math.min(1, 0.55 + near);
        } else {
          ctx.fillStyle = inkColor;
          ctx.globalAlpha = 0.9;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    }

    function drawStatic() {
      // Reduced-motion: render the mark at rest, no animation loop.
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.fillStyle = inkColor;
      ctx.globalAlpha = 0.9;
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.hx, p.hy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function onPointerMove(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }
    function onPointerLeave() {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    }

    resize();

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) drawStatic();
    });
    ro.observe(wrap);

    if (prefersReduced) {
      drawStatic();
    } else {
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerdown", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [density, repelRadius, repelForce]);

  return (
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        aria-label="Intuitum mark, rendered as interactive particles"
        role="img"
      />
    </div>
  );
}
