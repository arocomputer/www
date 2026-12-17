"use client";

import { Film, H, W, type Frame } from "@/components/film";
import { softShadow } from "@/components/shapes";
import {
  add,
  carry,
  draw,
  fit,
  grid,
  mix,
  mixAngle,
  mixVec,
  posed,
  shoot,
  type Pose,
  type Shot,
  type Vec,
} from "@/components/solids";
import { BENCH, CLUTTER, FLOOR, PARTS, ROOF } from "@/components/workshop";

/**
 * The homepage's drawing: a small wooden plane being built on a workbench
 * (its parts, the bench and the clutter are in components/workshop.ts), drawn in
 * Aro's greys by the 3D engine (components/solids.ts). The parts lie about the bench top, and go together the way
 * you'd really build one: the fuselage upside down, then the wing, the
 * undercarriage, the wheels and the screws from the tin; then it's turned
 * over for the tail, the fin, the pilot and the propeller. The camera cuts
 * in close on each step from its own angle (SHOTS), turns slowly round the
 * finished plane, and pulls out to the whole bench as it fades and starts
 * again. Soft shadows sit under the bench and under everything on it. Film
 * (components/film.tsx) plays it; under reduced motion it shows the plane
 * built.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

const BUILT: Pose = { at: [-5, 0.5, 0], heading: 0, pitch: 0, roll: 0 };
const UPSIDE: Pose = { ...BUILT, at: [-5, 0.5, ROOF], roll: Math.PI };

/** When each part goes on, in PARTS order: its start and how long it takes, in seconds. */
const FITS: [number, number][] = [
  [1.6, 0.9],
  [2.6, 0.8],
  [3.5, 0.65],
  [4.1, 0.55],
  [4.4, 0.55],
  [5.0, 0.6],
  [5.6, 0.5],
  [5.8, 0.5],
  [6.0, 0.5],
  [6.2, 0.5],
  [8.4, 0.65],
  [9.0, 0.65],
  [9.6, 0.55],
  [10.1, 0.7],
];
const FLIP: [number, number] = [6.9, 8.2];
/** One telling, after which it fades and starts again. */
const LOOP = 18;
const FADE = 0.6;

/** The plane as a whole at `t`: upside down, turning over, or on its wheels. */
function planeAt(t: number): Pose {
  if (t < FLIP[0]) return UPSIDE;
  if (t >= FLIP[1]) return BUILT;
  const k = inOut((t - FLIP[0]) / (FLIP[1] - FLIP[0]));
  return {
    ...BUILT,
    at: add(mixVec(UPSIDE.at, BUILT.at, k), [0, 0, 6 * Math.sin(Math.PI * k)]),
    roll: mix(Math.PI, 0, k),
  };
}

/** Each part's pose at `t`, and how far it is through being fitted (0 lying, 1 on). */
function partsAt(t: number) {
  const plane = planeAt(t);
  return PARTS.map((part, i) => {
    const fitted = carry(plane, part.pivot);
    const [start, length] = FITS[i];
    const k = clamp01((t - start) / length);
    if (k <= 0) return { pose: part.lying, k };
    if (k >= 1) return { pose: fitted, k };
    const e = inOut(k);
    const lift = part.name.startsWith("screw") ? 1.4 : 2.6;
    return {
      k,
      pose: {
        at: add(mixVec(part.lying.at, fitted.at, e), [
          0,
          0,
          lift * Math.sin(Math.PI * e),
        ]),
        heading: mixAngle(part.lying.heading, fitted.heading, e),
        pitch: mixAngle(part.lying.pitch, fitted.pitch, e),
        roll: mixAngle(part.lying.roll, fitted.roll, e),
      },
    };
  });
}

/** The plane's solids at `t`; the parts on their way in are lit. */
function partSolids(t: number) {
  return partsAt(t).flatMap(({ pose, k }, i) =>
    posed(PARTS[i].solids, PARTS[i].pivot, pose).map((solid) => ({
      ...solid,
      part: true,
      lit: k > 0 && k < 1,
    })),
  );
}

/** The whole bench, which the wide shot centres on from its opening angle. */
const BENCH_MIDDLE: Vec = [0, 0, -4.5];
const WIDE = fit([...BENCH, ...CLUTTER], -118, 34, W, H, 60);

/**
 * The shots (see Shot): what the camera looks at, how far in (1 fits the
 * bench), and from which bearing and height. Each part gets its own angle:
 * the fuselage from the left, the wing from the right, the wheels low and
 * close, the screws from straight above, the turn-over from down low, the
 * tail from behind, the propeller from in front; then a slow turn round the
 * finished plane, and out to the whole bench as it fades.
 */
const SHOTS: Shot[] = [
  [0, BENCH_MIDDLE, 1, -118, 34],
  [1.0, BENCH_MIDDLE, 1, -118, 34],
  [2.2, [-1, 2.4, 1.6], 2.7, -152, 26],
  [3.2, [-1.5, -1.5, 2.2], 2.3, -78, 44],
  [4.6, [-4, 0.5, 3.6], 3.7, -128, 22],
  [6.2, [-3.5, 0.5, 3.2], 2.6, -92, 72],
  [7.4, [-5, 0.5, 3.4], 1.45, -140, 16],
  [8.3, [-6, 0.5, 2], 1.8, -175, 24],
  [9.2, [-9.8, 0.5, 3.4], 3.4, -208, 30],
  [10.0, [-0.5, 0.5, 3.4], 3.6, -66, 34],
  [10.8, [3.6, 0.5, 2.3], 3.8, -18, 20],
  [11.7, [-1, 0.5, 1.8], 1.9, -58, 30],
  [13.6, [-1, 0.5, 1.8], 1.9, -150, 30],
  // A rest on the finished plane before it starts again.
  [16.4, [-1, 0.5, 1.6], 2.0, -158, 31],
  [LOOP, BENCH_MIDDLE, 1, -118, 34],
];

const SLAB = BENCH[BENCH.length - 1];

/**
 * Everything at `t`, back to front: the floor's grid and the bench's shadow
 * on it, the bench, the shadows on its top, and what's on it. The parts fade
 * in at the start of each telling and out at its end.
 */
function frame(t: number): Frame {
  const { camera, transform } = shoot(SHOTS, t, {
    width: W,
    height: H,
    wide: WIDE,
    loop: LOOP,
  });
  const parts = partSolids(t);
  return {
    transform,
    layers: [
      { grid: grid(40, camera, FLOOR).join("") },
      { shadow: softShadow([SLAB], FLOOR, 1.2, camera) },
      { shapes: draw(BENCH, camera) },
      { shadow: softShadow(CLUTTER, 0, 0.18, camera) },
      { shadow: softShadow(parts, 0, 0.18, camera), part: true },
      { shapes: draw([...CLUTTER, ...parts], camera) },
    ],
    vars: {
      "--parts": Math.min(clamp01(t / FADE), clamp01((LOOP - t) / FADE)),
    },
  };
}

export function Plane() {
  return (
    <Film
      label="A small wooden plane being put together on a workbench."
      loop={LOOP}
      // The finished plane, before the script runs and under reduced motion.
      start={12.4}
      // A little slower than real seconds, so each step reads.
      pace={0.8}
      frame={frame}
    />
  );
}
