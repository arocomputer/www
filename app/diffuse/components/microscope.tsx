import { Still } from "@/components/still";
import {
  front,
  grip,
  line,
  paint,
  rows,
  screw,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import type { Box } from "@/.opencode/skills/isometric/scripts/isometric";

/**
 * On your machine, or on every pull request: a microscope, three slides
 * lined up on its stage, each in its own colour: pull requests, looked at
 * one after another. It has what a real one does: three lenses on a turning
 * nosepiece, coarse and fine focus, a scale along the stage, and a lamp's
 * housing under it.
 *
 * x runs along the stage, y from its back (0) to its front (D), z up.
 */

const W = 64;
const D = 44;
const BASE = 5;
/** The stage, on the lamp's housing, which stands on the base in front of the column. */
const STAGE = { x: 3, y: 12, z: 16, w: 58, d: 24, h: 2.4 };
const LAMP = { x: 18, y: 12, z: BASE, w: 28, d: 20, h: STAGE.z - BASE };
const TOP = STAGE.z + STAGE.h;
const SLIDES = ["orange", "blue", "yellow"];
/** The column at the back. It and the arm are one piece: the same width, the same rounded back. */
const COLUMN = { x: 24, y: 2, w: 16, d: 10 };
const ROUND = 2;
/** The line everything round shares: the eyepiece, the arm's end, the lens and the middle slide's specimen. */
const AXIS = { x: W / 2, y: 22 };
const ARM = { z: TOP + 20, h: 8 };
const EYE = ARM.z + ARM.h;
/** Points round part of a circle, its angles in degrees. */
const arc = (x: number, y: number, r: number, from: number, to: number) =>
  Array.from({ length: 25 }, (_, k): [number, number] => {
    const a = ((from + ((to - from) * k) / 24) * Math.PI) / 180;
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  });
/** The column from above: a square front, a rounded back. */
const COLUMN_OUTLINE: [number, number][] = [
  [COLUMN.x, COLUMN.y + COLUMN.d],
  ...arc(COLUMN.x + ROUND, COLUMN.y + ROUND, ROUND, 180, 270),
  ...arc(COLUMN.x + COLUMN.w - ROUND, COLUMN.y + ROUND, ROUND, 270, 360),
  [COLUMN.x + COLUMN.w, COLUMN.y + COLUMN.d],
];
/** The arm from above: the column, carried forward to a half circle about the axis. */
const ARM_OUTLINE = [
  ...arc(AXIS.x, AXIS.y, COLUMN.w / 2, 0, 180),
  ...COLUMN_OUTLINE,
];

export function Microscope() {
  return (
    <Still
      label="A microscope with three glass slides lined up on its stage, orange, blue and yellow, its lens over the middle one."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: BASE },
        { ...STAGE },
        { x: COLUMN.x, y: 2, z: BASE, w: COLUMN.w, d: 28, h: EYE + 11 - BASE },
      ]}
      pad={22}
      draw={(iso) => {
        const { slab, face, quad, ring, cylinder, barrel, extrude } = iso;
        const parts: Part[] = [];
        const solid = (
          box: Box,
          detail = "",
          look: { r?: number; accent?: string } = {},
        ) => parts.push({ box, svg: slab({ ...box, ...look, detail }) });
        /** A round part standing on the axis, or `by` to its side, with a grip round it if `lines`. */
        const round = (
          z: number,
          radius: number,
          h: number,
          { by = 0, lines = 0, detail = "" } = {},
        ) => {
          const x = AXIS.x + by;
          parts.push({
            box: {
              x: x - radius,
              y: AXIS.y - radius,
              z,
              w: radius * 2,
              d: radius * 2,
              h,
            },
            svg: cylinder({
              x,
              y: AXIS.y,
              z,
              radius,
              h,
              detail:
                detail +
                grip(iso, {
                  x,
                  y: AXIS.y,
                  z,
                  axis: "z",
                  radius,
                  from: 0.7,
                  to: h - 0.7,
                  count: lines,
                }),
            }),
          });
        };
        /** A knob on the column's side, from `out` along x. */
        const knob = (
          out: number,
          radius: number,
          length: number,
          lines: number,
          detail = "",
        ) => {
          const at = { x: COLUMN.x + COLUMN.w + out, y: 7, z: TOP + 8 };
          parts.push({
            box: {
              x: at.x,
              y: at.y - radius,
              z: at.z - radius,
              w: length,
              d: radius * 2,
              h: radius * 2,
            },
            svg: barrel({
              ...at,
              axis: "x",
              radius,
              length,
              detail:
                detail +
                grip(iso, {
                  ...at,
                  axis: "x",
                  radius,
                  from: 0.5,
                  to: length - 0.5,
                  count: lines,
                }),
            }),
          });
        };

        // The base: a nameplate, a switch and the lamp's dial on its front, vents down its side.
        const base = slab({
          x: 0,
          y: 0,
          z: 0,
          w: W,
          d: D,
          h: BASE,
          r: 4,
          detail:
            face(front(D, 7, 22, 1.5, 3.5)) +
            line(iso, [8.2, D, 2.5], [16, D, 2.5]) +
            face(front(D, 42, 46, 1.6, 3.4)) +
            line(iso, [44, D, 1.6], [44, D, 3.4]) +
            Array.from({ length: 12 }, (_, n) =>
              line(iso, [W, 10 + n * 1.6, 1.4], [W, 10 + n * 1.6, 3.6]),
            ).join(""),
        });
        const dial = { x: 54, y: D, z: 2.5 };
        const brightness = barrel({
          ...dial,
          axis: "y",
          radius: 1.8,
          length: 1.4,
          detail: ring("left", [dial.x, D + 1.4, dial.z], 1),
        });

        // Drawn a little taller than its box, so the arm covers its top.
        const column = { ...COLUMN, z: BASE, h: ARM.z - BASE };
        const flank = COLUMN.x + COLUMN.w;
        parts.push({
          box: column,
          svg: extrude(COLUMN_OUTLINE, BASE, column.h + 1),
        });
        solid(
          LAMP,
          Array.from({ length: 5 }, (_, n) =>
            line(
              iso,
              [LAMP.x + 4, LAMP.y + LAMP.d, BASE + 1.8 + n * 1.1],
              [LAMP.x + LAMP.w - 4, LAMP.y + LAMP.d, BASE + 1.8 + n * 1.1],
            ),
          ).join(""),
          { r: 2 },
        );
        knob(0, 5, 3, 17);
        knob(3, 2.8, 2.6, 11, ring("right", [flank + 5.6, 7, TOP + 8], 1.6));

        // The stage: a scale along its front, and a rail the slides sit against.
        const edge = STAGE.y + STAGE.d;
        solid(
          STAGE,
          rows(
            iso,
            [STAGE.x + 5, edge, TOP],
            [STAGE.x + 5, edge, TOP - 1.4],
            [1, 0, 0],
            49,
            6,
          ) +
            [STAGE.x + 2.6, STAGE.x + STAGE.w - 2.6]
              .map((x) => screw(iso, "top", [x, edge - 2.6, TOP], 0.8))
              .join(""),
          { r: 2 },
        );
        solid({ x: 5.5, y: 13, z: TOP, w: 53, d: 1.6, h: 1 });
        SLIDES.forEach((colour, n) => {
          const slide = {
            x: 6.5 + n * 19.5,
            y: 15.2,
            z: TOP,
            w: 12,
            d: 17.6,
            h: 0.9,
          };
          const high = TOP + slide.h;
          const [cx, label] = [slide.x + 6, slide.y + 12.6];
          solid(
            slide,
            quad(slide.x + 1.2, label, 9.6, 3.8, high) +
              line(
                iso,
                [slide.x + 2.2, label + 1.3, high],
                [slide.x + 8.8, label + 1.3, high],
              ) +
              line(
                iso,
                [slide.x + 2.2, label + 2.5, high],
                [slide.x + 6.4, label + 2.5, high],
              ) +
              quad(slide.x + 1.6, AXIS.y - 4.4, 8.8, 8.8, high) +
              ring("top", [cx, AXIS.y, high], 3) +
              ring("top", [cx, AXIS.y, high], 1.4),
            { accent: colour },
          );
        });

        // The nosepiece and its lenses, the one in use over the middle slide.
        const nose = ARM.z - 4.4;
        for (const by of [-5, 5]) {
          round(nose - 5, 1.7, 5, { by });
        }
        round(nose - 10, 1.8, 2);
        round(nose - 8, 2.7, 8, { lines: 9 });
        round(nose, 7, 3, { lines: 19 });
        round(nose + 3, 5.6, 1.4);

        // The arm, and the eyepiece on it.
        parts.push({
          box: {
            x: COLUMN.x,
            y: COLUMN.y,
            z: ARM.z,
            w: COLUMN.w,
            d: AXIS.y + COLUMN.w / 2 - COLUMN.y,
            h: ARM.h,
          },
          svg: extrude(ARM_OUTLINE, ARM.z, ARM.h, {
            onto: column,
            detail:
              face(side(flank, 8, 19, ARM.z + 2.4, ARM.z + 5.6)) +
              line(iso, [flank, 9.4, ARM.z + 4], [flank, 15, ARM.z + 4]) +
              screw(iso, "right", [flank, 5.4, ARM.z + 4], 0.8) +
              [COLUMN.x + 3, flank - 3]
                .map((x) => screw(iso, "top", [x, 5, EYE], 0.9))
                .join(""),
          }),
        });
        round(EYE, 6, 1.2);
        round(EYE + 1.2, 4.6, 5);
        round(EYE + 6.2, 5.8, 4.4, {
          lines: 17,
          detail:
            ring("top", [AXIS.x, AXIS.y, EYE + 10.6], 4.4) +
            ring("top", [AXIS.x, AXIS.y, EYE + 10.6], 3.4),
        });
        return base + brightness + paint(parts);
      }}
    />
  );
}
