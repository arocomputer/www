"use client";

import { useEffect, useRef } from "react";

type Particle = {
  // Home position in CSS px (where the dot rests to form the mark).
  hx: number;
  hy: number;
  // Current position + velocity for repel/reform spring.
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Lower = denser sampling (pixel step). */
  density?: number;
  /** Cursor influence radius in canvas px. */
  repelRadius?: number;
  /** Strength of the cursor push. */
  repelForce?: number;
};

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
  density = 3,
  repelRadius = 48,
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

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cssW = 0;
    let cssH = 0;
    let particles: Particle[] = [];
    let raf = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    let inkColor = readColor(wrap, "--color-ink", "#17150f");
    let accentColor = readColor(wrap, "--color-accent", "#b54a2e");

    const logoPath = new Path2D(LOGO_PATH);

    // Sample the logo path into home positions by rasterizing it to an
    // offscreen canvas and reading filled pixels on a grid.
    function buildParticles() {
      // Fit the mark into the box with padding, preserving aspect ratio.
      const pad = 0.78;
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

      for (let y = 0; y < sample.height; y += step) {
        for (let x = 0; x < sample.width; x += step) {
          const alpha = img[(y * sample.width + x) * 4 + 3];
          if (alpha > 128) {
            const existing = next.length;
            next.push({
              hx: x,
              hy: y,
              // Start resting at the home position so the mark renders
              // fully formed on load (no fly-in / bounce).
              x: particles[existing] ? particles[existing].x : x,
              y: particles[existing] ? particles[existing].y : y,
              vx: 0,
              vy: 0,
              size: 1,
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

        // Spring back toward the home (logo) position.
        p.vx += (p.hx - p.x) * 0.12;
        p.vy += (p.hy - p.y) * 0.12;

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

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        if (near > 0.02) {
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = Math.min(1, 0.55 + near);
        } else {
          ctx.fillStyle = inkColor;
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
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

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    raf = requestAnimationFrame(frame);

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
        aria-label="Intuitum mark, rendered as an interactive field of particles"
        role="img"
      />
    </div>
  );
}
