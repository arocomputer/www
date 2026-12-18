import { Still } from "@/components/still";
import { etch, front, paint, side, type Part } from "@/components/parts";
import { COLOURS } from "./colours";

/**
 * Probe a model first: a board in a test fixture, a gantry over it holding
 * three probes down on its test pads, and a light on the fixture's front for
 * each: the checks Ai runs before your app depends on a model, each in its
 * own colour, in the order the paragraph names them: the stream, the tool
 * call and the recovery.
 *
 * x runs along the fixture, y from its back (0) to its front (D), z up.
 */

const W = 64;
const D = 40;
const BASE = 5;
/** The board, on standoffs above the base. */
const BOARD = { x: 10, y: 9, z: BASE + 2, w: 44, d: 24, h: 1.2 };
const TOP = BOARD.z + BOARD.h;
/** The gantry: two posts and the bar across them, over the board's middle. */
const BAR = { y: 18, d: 5, z: 27, h: 4 };
/** Each probe's place across the board: over a pad wired to its own finger. */
const PROBES = [26, 35, 44];
/** The edge connector's fingers along the board's front, by their middles. */
const FINGERS = Array.from({ length: 13 }, (_, i) => 14 + i * 3);
const FINGER_Y = 30;
/** The chip in the back corner, its legs on the fingers' lines. */
const CHIP = { x: 12.5, y: 12, w: 9, d: 8, legs: [14, 17, 20] };
const PROBE_Y = BAR.y + BAR.d / 2;

export function Bench() {
  return (
    <Still
      label="A circuit board in a test fixture. Three probes on a gantry rest on its test pads, lit orange, blue and yellow, with a light in each colour on the fixture's front."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: BASE },
        {
          x: 4,
          y: BAR.y,
          z: BASE,
          w: W - 8,
          d: BAR.d,
          h: BAR.z + BAR.h - BASE,
        },
      ]}
      draw={(iso) => {
        const { slab, quad, face, ring, cylinder } = iso;
        const parts: Part[] = [];

        // The base: a light per probe on its front, a switch, and vents along its side.
        const lights = PROBES.map(
          (_, n) =>
            `<g data-accent="${COLOURS[n]}">${face(front(D, 34 + n * 5, 36 + n * 5, 2, 3), "light")}</g>`,
        ).join("");
        const base = { x: 0, y: 0, z: 0, w: W, d: D, h: BASE };
        parts.push({
          box: base,
          svg: slab({
            ...base,
            r: 1.5,
            detail:
              lights +
              face(front(D, 4, 14, 1.4, 3.6)) +
              ring("left", [20, D, 2.5], 1) +
              face(side(W, 6, 34, 1.4, 3.6)),
          }),
        });

        for (const [x, y] of [
          [BOARD.x + 2, BOARD.y + 2],
          [BOARD.x + BOARD.w - 2, BOARD.y + 2],
          [BOARD.x + 2, BOARD.y + BOARD.d - 2],
          [BOARD.x + BOARD.w - 2, BOARD.y + BOARD.d - 2],
        ]) {
          parts.push({
            box: { x: x - 0.8, y: y - 0.8, z: BASE, w: 1.6, d: 1.6, h: 2 },
            svg: cylinder({ x, y, z: BASE, radius: 0.8, h: 2 }),
          });
        }

        // The board. Every trace runs straight to the front, where the
        // edge connector's fingers are: one from each probe's pad and one
        // from each of the chip's legs. The capacitors stand where no trace
        // runs, clear of the probes in front of them.
        const traces = [
          ...PROBES.map((x) => [x, PROBE_Y + 1.4]),
          ...CHIP.legs.map((x) => [x, CHIP.y + CHIP.d + 0.8]),
        ].map(
          ([x, y0]) => [x, y0, x, FINGER_Y] as [number, number, number, number],
        );
        parts.push({
          box: BOARD,
          svg: slab({
            ...BOARD,
            detail:
              PROBES.map((x) => ring("top", [x, PROBE_Y, TOP], 1.4)).join("") +
              etch(iso, TOP, traces) +
              FINGERS.map((x) => quad(x - 0.9, FINGER_Y, 1.8, 2.4, TOP)).join(
                "",
              ) +
              [
                [BOARD.x + 2, BOARD.y + 2],
                [BOARD.x + BOARD.w - 2, BOARD.y + 2],
                [BOARD.x + 2, BOARD.y + BOARD.d - 2],
                [BOARD.x + BOARD.w - 2, BOARD.y + BOARD.d - 2],
              ]
                .map(([x, y]) => ring("top", [x, y, TOP], 0.8))
                .join(""),
          }),
        });
        const chip = {
          x: CHIP.x,
          y: CHIP.y,
          z: TOP,
          w: CHIP.w,
          d: CHIP.d,
          h: 1,
        };
        parts.push({
          box: chip,
          svg: slab({
            ...chip,
            detail:
              etch(
                iso,
                TOP,
                CHIP.legs.map((x) => [
                  x,
                  CHIP.y + CHIP.d,
                  x,
                  CHIP.y + CHIP.d + 0.8,
                ]),
              ) + iso.ring("top", [CHIP.x + 1.6, CHIP.y + 1.6, TOP + 1], 0.5),
          }),
        });
        for (const [x, y] of [
          [23.8, 12],
          [31.5, 12.5],
        ]) {
          parts.push({
            box: { x: x - 1.2, y: y - 1.2, z: TOP, w: 2.4, d: 2.4, h: 2.6 },
            svg: cylinder({ x, y, z: TOP, radius: 1.2, h: 2.6 }),
          });
        }

        // The gantry: posts at both ends and the bar across.
        for (const x of [4, W - 8]) {
          const post = {
            x,
            y: BAR.y,
            z: BASE,
            w: 4,
            d: BAR.d,
            h: BAR.z - BASE,
          };
          parts.push({ box: post, svg: slab(post) });
        }
        const bar = { x: 4, y: BAR.y, z: BAR.z, w: W - 8, d: BAR.d, h: BAR.h };
        parts.push({
          box: bar,
          svg: slab({
            ...bar,
            detail: PROBES.map((x) =>
              ring("top", [x, PROBE_Y, BAR.z + BAR.h], 1.6),
            ).join(""),
          }),
        });

        // The probes: a barrel down from the bar, a fine tip on the pad.
        PROBES.forEach((x, n) => {
          const barrel = {
            x: x - 1.5,
            y: PROBE_Y - 1.5,
            z: 14,
            w: 3,
            d: 3,
            h: BAR.z - 14,
          };
          parts.push({
            box: barrel,
            svg: cylinder({
              x,
              y: PROBE_Y,
              z: 14,
              radius: 1.5,
              h: BAR.z - 14,
              accent: COLOURS[n],
            }),
          });
          const tip = {
            x: x - 0.4,
            y: PROBE_Y - 0.4,
            z: TOP,
            w: 0.8,
            d: 0.8,
            h: 14 - TOP,
          };
          parts.push({
            box: tip,
            svg: cylinder({
              x,
              y: PROBE_Y,
              z: TOP,
              radius: 0.4,
              h: 14 - TOP,
              accent: COLOURS[n],
            }),
          });
        });
        return paint(parts);
      }}
    />
  );
}
