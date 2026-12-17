import {
  depthSort,
  type Box,
  type Point,
  type createIso,
} from "@/.agents/skills/isometric/scripts/isometric";

/**
 * What Ask's drawings share: each task's colour, and a way to paint parts
 * (a box for ordering, and its markup) back to front.
 */

/** Each task's colour, in the order the hero session sends them, in every drawing. */
export const TASK = ["orange", "blue", "yellow"] as const;

/** A part of a drawing: the box that orders it, and its markup, detail included. */
export type Part = { box: Box; svg: string };

/** The parts' markup, back to front. */
export const paint = (parts: Part[]) =>
  depthSort(parts, (p) => p.box)
    .map((p) => p.svg)
    .join("");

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
 * A rectangle on a front, the face at y looking toward +y: x0–x1 by z0–z1,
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

/** A rectangle on a side, the face at x looking toward +x: y0–y1 by z0–z1, counter-clockwise from outside. */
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
