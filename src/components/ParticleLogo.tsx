"use client";

import { useEffect, useRef } from "react";

type Vec3 = { x: number; y: number; z: number };

type Particle = {
  // Home position in cube space (roughly -1..1).
  bx: number;
  by: number;
  bz: number;
  // Current + target screen position (CSS px).
  x: number;
  y: number;
  // Velocity for spring/repel offset.
  vx: number;
  vy: number;
  size: number;
};

type ParticleLogoProps = {
  className?: string;
  /** Particles distributed along each cube edge. Higher = denser. */
  pointsPerEdge?: number;
  /** Spin speed in radians per frame. */
  spin?: number;
  /** Cursor influence radius in canvas px. */
  repelRadius?: number;
  /** Strength of the cursor push. */
  repelForce?: number;
};

function readColor(el: HTMLElement, varName: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(varName).trim();
  return v || fallback;
}

// Unit cube corners.
const CORNERS: Vec3[] = [
  { x: -1, y: -1, z: -1 },
  { x: 1, y: -1, z: -1 },
  { x: 1, y: 1, z: -1 },
  { x: -1, y: 1, z: -1 },
  { x: -1, y: -1, z: 1 },
  { x: 1, y: -1, z: 1 },
  { x: 1, y: 1, z: 1 },
  { x: -1, y: 1, z: 1 },
];

// 12 edges as pairs of corner indices.
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

export function ParticleLogo({
  className,
  pointsPerEdge = 60,
  spin = 0.006,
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

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cssW = 0;
    let cssH = 0;
    let particles: Particle[] = [];
    let raf = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    let inkColor = readColor(wrap, "--color-ink", "#17150f");
    let accentColor = readColor(wrap, "--color-accent", "#b54a2e");

    // Continuous spin angle + a fixed isometric-ish tilt so the silhouette
    // reads as the Intuitum hexagonal cube as it passes through iso angles.
    let angle = Math.PI / 4;
    const tilt = Math.atan(1 / Math.SQRT2); // ~35.26deg, true isometric tilt
    let worldScale = 1;

    function buildParticles() {
      const next: Particle[] = [];
      // Outer cube + a nested inner cube echo the layered Intuitum mark.
      const scales = [1, 0.5];

      for (const s of scales) {
        for (const [a, b] of EDGES) {
          const ca = CORNERS[a];
          const cb = CORNERS[b];
          for (let i = 0; i < pointsPerEdge; i++) {
            const t = i / pointsPerEdge;
            // Light jitter keeps the lines from looking mechanical.
            const j = 0.012;
            const bx = (ca.x + (cb.x - ca.x) * t) * s + (Math.random() - 0.5) * j;
            const by = (ca.y + (cb.y - ca.y) * t) * s + (Math.random() - 0.5) * j;
            const bz = (ca.z + (cb.z - ca.z) * t) * s + (Math.random() - 0.5) * j;
            const existing = particles[next.length];
            next.push({
              bx,
              by,
              bz,
              x: existing ? existing.x : Math.random() * cssW,
              y: existing ? existing.y : Math.random() * cssH,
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
      // Fit the cube into the box with padding.
      worldScale = Math.min(cssW, cssH) * 0.3;
      buildParticles();
    }

    // Rotate a cube-space point by the current angle + tilt and project it to
    // screen space with perspective. Returns position + a depth factor.
    function project(bx: number, by: number, bz: number) {
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      // Spin around the vertical (Y) axis.
      const x1 = bx * cosA + bz * sinA;
      const z1 = -bx * sinA + bz * cosA;
      const y1 = by;
      // Fixed tilt around the X axis.
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const y2 = y1 * cosT - z1 * sinT;
      const z2 = y1 * sinT + z1 * cosT;
      // Perspective: nearer points (smaller z2) get larger/brighter.
      const camera = 4;
      const persp = camera / (camera + z2);
      return {
        sx: cssW / 2 + x1 * worldScale * persp,
        sy: cssH / 2 + y2 * worldScale * persp,
        depth: persp,
      };
    }

    function frame() {
      if (!prefersReduced) angle += spin;
      ctx.clearRect(0, 0, cssW, cssH);

      const r2 = repelRadius * repelRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const { sx, sy, depth } = project(p.bx, p.by, p.bz);

        // Spring the rendered dot toward its projected target.
        p.vx += (sx - p.x) * 0.2;
        p.vy += (sy - p.y) * 0.2;

        // Cursor repulsion in screen space.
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

        p.vx *= 0.78;
        p.vy *= 0.78;
        p.x += p.vx;
        p.y += p.vy;

        // Depth cue via opacity so dots stay a uniform size.
        const depthAlpha = Math.max(0.18, Math.min(1, (depth - 0.55) * 1.7));
        if (near > 0.02) {
          ctx.fillStyle = accentColor;
          ctx.globalAlpha = Math.min(1, 0.55 + near);
        } else {
          ctx.fillStyle = inkColor;
          ctx.globalAlpha = depthAlpha;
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
  }, [pointsPerEdge, spin, repelRadius, repelForce]);

  return (
    <div ref={wrapRef} className={className}>
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        aria-label="Intuitum mark, rendered as an interactive spinning 3D cube of particles"
        role="img"
      />
    </div>
  );
}
