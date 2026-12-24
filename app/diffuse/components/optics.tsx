import { Still } from "@/components/still";
import {
  etch,
  front,
  grip,
  line,
  paint,
  screw,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import type {
  Box,
  Point,
} from "@/.opencode/skills/isometric/scripts/isometric";

/**
 * Diffuse's drawings are optical instruments, for looking closely, as Ask's
 * are computers and Ai's are electrical gear. This is the first.
 *
 * It follows a change to what it breaks: an optical bench. One blue beam
 * leaves the laser, and two beamsplitters in its path each turn some of it
 * into a detector, orange and yellow: one change, and the files it reaches.
 * The rest is what a real bench has: a grid of threaded holes, a lens, and a
 * bolted mount under every part.
 *
 * x runs along the bench, y from its back (0) to its front (D), z up.
 */

const W = 100;
const D = 54;
const BASE = 4;
/** The grid of threaded holes: one every `PITCH`, as on a real bench. */
const PITCH = 5;
/** The beam's line along the bench, and its height. */
const BEAM = { y: 37.5, z: BASE + 11 };
const THICK = 0.7;
const LASER = { x: 5, w: 25, d: 12, h: 16 };
const LENS = { x: 41, radius: 5.4, length: 2.4 };
/** Where each splitter stands on the beam, and its detector's colour. */
const ARMS = [
  { x: 60, colour: "orange" },
  { x: 87, colour: "yellow" },
];
/** A cube's footprint, and how far it reaches below and above the beam: more than half its width, so the beam clears its corners. */
const CUBE = 8;
const BELOW = 5;
const ABOVE = 5.6;
const DETECTOR = { y: 5, d: 11, w: 14, h: 17 };
/** The tube on a detector's front, which the beam goes into. */
const TUBE = { radius: 4.6, length: 3 };

export function Optics() {
  return (
    <Still
      label="An optical bench. A blue laser's beam passes through a lens and two glass cubes, and each cube turns part of it into a detector behind, one orange and one yellow."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: BASE },
        { x: LASER.x, y: 30, z: BASE, w: LASER.w, d: LASER.d, h: LASER.h },
      ]}
      pad={26}
      draw={(iso) => {
        const { slab, ring, face, quad, cylinder, barrel } = iso;
        const parts: Part[] = [];
        const solid = (
          box: Box,
          detail = "",
          look: { r?: number; accent?: string } = {},
        ) => parts.push({ box, svg: slab({ ...box, ...look, detail }) });
        const round = (
          x: number,
          y: number,
          z: number,
          radius: number,
          h: number,
          detail = "",
        ) =>
          parts.push({
            box: {
              x: x - radius,
              y: y - radius,
              z,
              w: radius * 2,
              d: radius * 2,
              h,
            },
            svg: cylinder({ x, y, z, radius, h, detail }),
          });
        /** A post in its holder, from the bench up to `top`. */
        const post = (x: number, y: number, top: number) => {
          const foot = BASE + 1.2;
          solid(
            { x: x - 5, y: y - 3.6, z: BASE, w: 10, d: 7.2, h: 1.2 },
            [-3.7, 3.7]
              .map((by) => screw(iso, "top", [x + by, y, foot], 0.7))
              .join(""),
            { r: 1 },
          );
          round(x, y, foot, 2, top - foot - 1);
          round(x, y, top - 1, 2.8, 1);
        };
        /** A stretch of the beam: a thin solid bar of light. */
        const beam = (box: Pick<Box, "x" | "y" | "w" | "d">) =>
          solid({ ...box, z: BEAM.z - THICK / 2, h: THICK }, "", {
            accent: "blue",
          });

        const grid = Array.from({ length: W / PITCH - 1 }, (_, i) =>
          Array.from({ length: 10 }, (_, j): [number, number] => [
            (i + 1) * PITCH,
            (j + 1) * PITCH - 0.5,
          ]),
        ).flat();
        const bench = slab({
          x: 0,
          y: 0,
          z: 0,
          w: W,
          d: D,
          h: BASE,
          r: 2,
          detail:
            grid.map(([x, y]) => ring("top", [x, y, BASE], 0.5)).join("") +
            face(front(D, 8, 24, 1.2, 2.8)) +
            face(side(W, 18, 36, 1.2, 2.8)),
        });

        // The laser, clamped down along its front, its fins on top.
        const top = BASE + LASER.h;
        const y0 = BEAM.y - LASER.d / 2;
        const yf = y0 + LASER.d;
        const nose = LASER.x + LASER.w;
        solid(
          { x: LASER.x, y: y0, z: BASE, w: LASER.w, d: LASER.d, h: LASER.h },
          etch(
            iso,
            top,
            Array.from({ length: 13 }, (_, n) => [
              LASER.x + 3.5 + n * 1.3,
              y0 + 1.8,
              LASER.x + 3.5 + n * 1.3,
              yf - 1.8,
            ]),
          ) +
            face(front(yf, LASER.x + 3, LASER.x + 13, top - 7, top - 3)) +
            line(
              iso,
              [LASER.x + 4.2, yf, top - 4.4],
              [LASER.x + 11, yf, top - 4.4],
            ) +
            line(
              iso,
              [LASER.x + 4.2, yf, top - 5.6],
              [LASER.x + 8.6, yf, top - 5.6],
            ) +
            ring("left", [nose - 4, yf, top - 5], 1.2) +
            face(
              front(yf, nose - 8.4, nose - 7.2, top - 5.6, top - 4.4),
              "light",
            ) +
            line(
              iso,
              [LASER.x + 1.5, yf, BASE + 4],
              [nose - 1.5, yf, BASE + 4],
            ) +
            [y0 + 1.6, yf - 1.6]
              .flatMap((y) => [
                screw(iso, "right", [nose, y, top - 1.8], 0.5),
                screw(iso, "right", [nose, y, BASE + 1.8], 0.5),
              ])
              .join(""),
          { r: 1, accent: "blue" },
        );
        for (const x of [LASER.x + 3.5, nose - 7.5])
          solid(
            { x, y: yf, z: BASE, w: 4, d: 3.6, h: 1.4 },
            screw(iso, "top", [x + 2, yf + 2, BASE + 1.4], 0.8),
            { r: 0.6 },
          );
        const aperture = (x: number, radius: number, length: number) =>
          parts.push({
            box: {
              x,
              y: BEAM.y - radius,
              z: BEAM.z - radius,
              w: length,
              d: radius * 2,
              h: radius * 2,
            },
            svg: barrel({
              x,
              y: BEAM.y,
              z: BEAM.z,
              axis: "x",
              radius,
              length,
              accent: "blue",
            }),
          });
        aperture(nose, 3.6, 1);
        aperture(nose + 1, 2.2, 2.4);

        // The lens, in its ring.
        beam({
          x: nose + 3.4,
          y: BEAM.y - THICK / 2,
          w: LENS.x - nose - 3.4,
          d: THICK,
        });
        post(LENS.x + LENS.length / 2, BEAM.y, BEAM.z - LENS.radius);
        const lens = {
          x: LENS.x,
          y: BEAM.y,
          z: BEAM.z,
          axis: "x",
          radius: LENS.radius,
        } as const;
        const glass: Point = [LENS.x + LENS.length, BEAM.y, BEAM.z];
        parts.push({
          box: {
            x: LENS.x,
            y: BEAM.y - LENS.radius,
            z: BEAM.z - LENS.radius,
            w: LENS.length,
            d: LENS.radius * 2,
            h: LENS.radius * 2,
          },
          svg: barrel({
            ...lens,
            length: LENS.length,
            detail:
              grip(iso, {
                ...lens,
                from: 0.5,
                to: LENS.length - 0.5,
                count: 22,
              }) +
              ring("right", glass, 4.3) +
              ring("right", glass, 3.7),
          }),
        });

        let from = LENS.x + LENS.length;
        for (const { x, colour } of ARMS) {
          const cube = x - CUBE / 2;
          beam({ x: from, y: BEAM.y - THICK / 2, w: cube - from, d: THICK });
          from = cube + CUBE;

          // The glass on its mount, with the mirrored plane across it.
          const [back, near] = [BEAM.y - CUBE / 2, BEAM.y + CUBE / 2];
          const low = BEAM.z - BELOW;
          const high = BEAM.z + ABOVE;
          post(x, BEAM.y, low - 1);
          solid(
            {
              x: cube - 0.8,
              y: back - 0.8,
              z: low - 1,
              w: CUBE + 1.6,
              d: CUBE + 1.6,
              h: 1,
            },
            "",
            { r: 0.6 },
          );
          solid(
            { x: cube, y: back, z: low, w: CUBE, d: CUBE, h: BELOW + ABOVE },
            line(iso, [cube, near, high], [cube + CUBE, back, high]) +
              quad(cube + 0.9, back + 0.9, CUBE - 1.8, CUBE - 1.8, high),
          );

          // The detector, bolted down, its tube facing the cube.
          const wall = DETECTOR.y + DETECTOR.d;
          const mouth = wall + TUBE.length;
          const left = x - DETECTOR.w / 2;
          const roof = BASE + DETECTOR.h;
          beam({ x: x - THICK / 2, y: mouth, w: THICK, d: back - mouth });
          for (const by of [left - 2.6, left + DETECTOR.w])
            solid(
              { x: by, y: wall - 6, z: BASE, w: 2.6, d: 4, h: 1.2 },
              screw(iso, "top", [by + 1.3, wall - 4, BASE + 1.2], 0.7),
            );
          solid(
            {
              x: left,
              y: DETECTOR.y,
              z: BASE,
              w: DETECTOR.w,
              d: DETECTOR.d,
              h: DETECTOR.h,
            },
            etch(
              iso,
              roof,
              [0, 1, 2, 3, 4, 5].map((n) => [
                left + 2.4,
                DETECTOR.y + 2 + n * 1.2,
                left + DETECTOR.w - 2.4,
                DETECTOR.y + 2 + n * 1.2,
              ]),
            ) +
              [left + 1.5, left + DETECTOR.w - 1.5]
                .flatMap((sx) => [
                  screw(iso, "left", [sx, wall, roof - 1.6], 0.5),
                  screw(iso, "left", [sx, wall, BASE + 1.8], 0.5),
                ])
                .join("") +
              [0, 1, 2, 3, 4]
                .map((n) =>
                  line(
                    iso,
                    [left + DETECTOR.w, DETECTOR.y + 3 + n * 1.3, BASE + 5],
                    [left + DETECTOR.w, DETECTOR.y + 3 + n * 1.3, roof - 4],
                  ),
                )
                .join(""),
            { r: 1, accent: colour },
          );
          const tube = {
            x,
            y: wall,
            z: BEAM.z,
            axis: "y",
            radius: TUBE.radius,
          } as const;
          const eye: Point = [x, mouth, BEAM.z];
          parts.push({
            box: {
              x: x - TUBE.radius,
              y: wall,
              z: BEAM.z - TUBE.radius,
              w: TUBE.radius * 2,
              d: TUBE.length,
              h: TUBE.radius * 2,
            },
            svg: barrel({
              ...tube,
              length: TUBE.length,
              accent: colour,
              detail: ring("left", eye, 3.5) + ring("left", eye, 1.9),
            }),
          });
        }
        return bench + paint(parts);
      }}
    />
  );
}
