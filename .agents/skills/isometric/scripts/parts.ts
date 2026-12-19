/**
 * What drawings are made of beyond bare solids: the parts' paint order, and
 * the details real objects have (screws, grips, scales, vents). Each detail
 * returns etched markup for a solid's `detail`. Pass the `iso` that
 * `createIso` returned.
 */
import {
  depthSort,
  type Box,
  type Point,
  type createIso,
} from "./isometric.ts";

/** A part of a drawing: the box that orders it, and its markup, detail included. */
export type Part = { box: Box; svg: string };

/**
 * The parts' markup, back to front. Parts may touch, but two that pass through
 * each other have no right order, so it refuses them and says which.
 */
export function paint(parts: Part[]) {
  const shared = (from: number, size: number, other: number, length: number) =>
    Math.min(from + size, other + length) - Math.max(from, other);
  parts.forEach(({ box: a }, n) => {
    for (const { box: b } of parts.slice(n + 1))
      if (
        shared(a.x, a.w, b.x, b.w) > 1e-6 &&
        shared(a.y, a.d, b.y, b.d) > 1e-6 &&
        shared(a.z ?? 0, a.h, b.z ?? 0, b.h) > 1e-6
      )
        throw new Error(
          `These parts pass through each other: ${JSON.stringify(a)} and ${JSON.stringify(b)}`,
        );
  });
  return depthSort(parts, (p) => p.box)
    .map((p) => p.svg)
    .join("");
}

type Iso = ReturnType<typeof createIso>;

/** Etched lines on a top at height z, each from one world point to another. */
export function etch(
  iso: Iso,
  z: number,
  lines: [number, number, number, number][],
) {
  return lines
    .map(([x0, y0, x1, y1]) => iso.seg(iso.iso(x0, y0, z), iso.iso(x1, y1, z)))
    .join("");
}

/**
 * A rectangle on a front, the kernel's `left` face, at y looking toward +y: x0–x1 by z0–z1,
 * its corners counter-clockwise from outside, as the kernel's `face` wants.
 */
export const front = (
  y: number,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
): Point[] => [
  [x0, y, z0],
  [x0, y, z1],
  [x1, y, z1],
  [x1, y, z0],
];

/** A rectangle on a side, the kernel's `right` face, at x looking toward +x: y0–y1 by z0–z1, counter-clockwise from outside. */
export const side = (
  x: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): Point[] => [
  [x, y0, z0],
  [x, y1, z0],
  [x, y1, z1],
  [x, y0, z1],
];

/** An etched line from one world point to another, on any face. */
export const line = (iso: Iso, from: Point, to: Point) =>
  iso.seg(iso.iso(...from), iso.iso(...to));

/**
 * A row of `count` etched lines, the first from `from` to `to` and each next
 * one moved by `step`: vents, fins, louvres. With `long`, every `long`th line
 * keeps its length and the rest are half as long: a scale.
 */
export const rows = (
  iso: Iso,
  from: Point,
  to: Point,
  step: Point,
  count: number,
  long = 1,
) =>
  Array.from({ length: count }, (_, n) => {
    const reach = n % long ? 0.5 : 1;
    const start = from.map((v, i) => v + step[i] * n) as Point;
    const end = start.map((v, i) => v + (to[i] - from[i]) * reach) as Point;
    return line(iso, start, end);
  }).join("");

/** A screw's head on a face: two rings. `left` faces +y, `right` faces +x. */
export const screw = (
  iso: Iso,
  plane: "top" | "left" | "right",
  at: Point,
  radius = 0.7,
) => iso.ring(plane, at, radius) + iso.ring(plane, at, radius * 0.4);

/**
 * The grip on a round part: etched lines along it, on the half the eye sees.
 * `x`, `y`, `z` is the middle of its far end, or of its foot when `axis` is z,
 * as for `barrel` and `cylinder`; the lines run from `from` to `to` along it.
 */
export function grip(
  iso: Iso,
  {
    x,
    y,
    z,
    axis,
    radius,
    from,
    to,
    count,
  }: {
    x: number;
    y: number;
    z: number;
    axis: "x" | "y" | "z";
    radius: number;
    from: number;
    to: number;
    count: number;
  },
) {
  return Array.from({ length: count }, (_, k) => {
    const a = (-45 + ((k + 1) * 180) / (count + 1)) * (Math.PI / 180);
    const [c, s] = [radius * Math.cos(a), radius * Math.sin(a)];
    const on = (along: number): Point =>
      axis === "x"
        ? [x + along, y + c, z + s]
        : axis === "y"
          ? [x + c, y + along, z + s]
          : [x + c, y + s, z + along];
    return line(iso, on(from), on(to));
  }).join("");
}
