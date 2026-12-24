import { Still } from "@/components/still";
import {
  etch,
  front,
  grip,
  line,
  paint,
  rows,
  screw,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { COLOURS } from "./colours";

/**
 * Probe a model first: a board in a test fixture, a gantry over it holding
 * three probes down on its test pads, each clamped to the bar, and a light
 * on the fixture's front for each: the checks Ai runs before your app depends on a model, each in its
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
              PROBES.map((_, n) =>
                face(front(D, 33.4 + n * 5, 36.6 + n * 5, 1.4, 3.6)),
              ).join("") +
              face(front(D, 4, 16, 1.4, 3.6)) +
              line(iso, [5.2, D, 2.5], [12, D, 2.5]) +
              ring("left", [21, D, 2.5], 1) +
              ring("left", [25, D, 2.5], 1) +
              face(front(D, 52, 59, 1.4, 3.6)) +
              line(iso, [55.5, D, 1.4], [55.5, D, 3.6]) +
              Array.from({ length: 16 }, (_, n) =>
                line(iso, [W, 6 + n * 1.5, 1.4], [W, 6 + n * 1.5, 3.6]),
              ).join("") +
              [
                [3, 3],
                [W - 3, 3],
                [3, D - 3],
                [W - 3, D - 3],
              ]
                .map(([x, y]) => screw(iso, "top", [x, y, BASE], 0.9))
                .join(""),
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
        // Memory beside the chip, a socket at the board's end, and a row of
        // small parts between the traces.
        for (const x of [27.4, 36.4]) {
          const ram = { x, y: 11, z: TOP, w: 6, d: 3.6, h: 0.8 };
          parts.push({
            box: ram,
            svg: slab({
              ...ram,
              detail:
                etch(
                  iso,
                  TOP,
                  [0, 1, 2, 3, 4].map((n) => [
                    x + 1 + n,
                    ram.y + ram.d,
                    x + 1 + n,
                    ram.y + ram.d + 0.6,
                  ]),
                ) + ring("top", [x + 1.1, ram.y + 1.1, TOP + 0.8], 0.4),
            }),
          });
        }
        const socket = { x: 48, y: 11.6, z: TOP, w: 4.6, d: 12, h: 2.4 };
        parts.push({
          box: socket,
          svg: slab({
            ...socket,
            detail:
              quad(49, 12.6, 2.6, 10, TOP + 2.4) +
              etch(
                iso,
                TOP + 2.4,
                [0, 1, 2, 3, 4, 5, 6].map((n) => [
                  49.6,
                  13.6 + n * 1.35,
                  51,
                  13.6 + n * 1.35,
                ]),
              ),
          }),
        });
        for (const x of [22.4, 28.4, 31.4, 37.4, 40.4, 46.4]) {
          const small = { x, y: 26, z: TOP, w: 1.2, d: 2.2, h: 0.5 };
          parts.push({
            box: small,
            svg: slab({
              ...small,
              detail: etch(iso, TOP + 0.5, [
                [x, 26.6, x + 1.2, 26.6],
                [x, 27.6, x + 1.2, 27.6],
              ]),
            }),
          });
        }
        const can = { x: 24, y: 12.4, z: TOP, radius: 1.2, h: 2.6 };
        parts.push({
          box: {
            x: can.x - 1.2,
            y: can.y - 1.2,
            z: TOP,
            w: 2.4,
            d: 2.4,
            h: 2.6,
          },
          svg: cylinder(can),
        });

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
          const plate = { x: x - 1, y: BAR.y - 3, z: BASE, w: 6, d: 11, h: 1 };
          const foot = BASE + plate.h;
          parts.push(
            {
              box: plate,
              svg: slab({
                ...plate,
                r: 0.8,
                detail: [BAR.y - 1.5, BAR.y + 6.5]
                  .map((y) => screw(iso, "top", [x + 2, y, foot], 0.8))
                  .join(""),
              }),
            },
            {
              box: { ...post, z: foot, h: post.h - plate.h },
              svg: slab({
                ...post,
                z: foot,
                h: post.h - plate.h,
                detail: face(
                  side(x + 4, BAR.y + 1.4, BAR.y + BAR.d - 1.4, 9, BAR.z - 3),
                ),
              }),
            },
          );
        }
        const bar = { x: 4, y: BAR.y, z: BAR.z, w: W - 8, d: BAR.d, h: BAR.h };
        parts.push({
          box: bar,
          svg: slab({
            ...bar,
            // A scale along its front, and the bolts that hold it to its posts.
            detail:
              rows(
                iso,
                [10, BAR.y + BAR.d, BAR.z + BAR.h],
                [10, BAR.y + BAR.d, BAR.z + BAR.h - 1.4],
                [1, 0, 0],
                45,
                5,
              ) +
              [6, W - 6]
                .map((x) => screw(iso, "top", [x, PROBE_Y, BAR.z + BAR.h], 1))
                .join("") +
              screw(iso, "right", [W - 4, PROBE_Y, BAR.z + BAR.h / 2], 0.9),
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
              detail: grip(iso, {
                x,
                y: PROBE_Y,
                z: 14,
                axis: "z",
                radius: 1.5,
                from: 1,
                to: 4.4,
                count: 7,
              }),
            }),
          });
          // The clamp that holds it to the bar, its screw, and its cable's plug.
          const clamp = {
            x: x - 2.4,
            y: BAR.y + BAR.d,
            z: BAR.z - 0.6,
            w: 4.8,
            d: 1.2,
            h: BAR.h - 0.6,
          };
          const near = clamp.y + clamp.d;
          parts.push(
            { box: clamp, svg: slab({ ...clamp, r: 0.3 }) },
            {
              box: {
                x: x - 1.1,
                y: near,
                z: BAR.z,
                w: 2.2,
                d: 1.6,
                h: 2.2,
              },
              svg: iso.barrel({
                x,
                y: near,
                z: BAR.z + 1.1,
                axis: "y",
                radius: 1.1,
                length: 1.6,
                detail: ring("left", [x, near + 1.6, BAR.z + 1.1], 0.5),
              }),
            },
          );
          for (const [z, radius, h] of [
            [BAR.z + BAR.h, 1.9, 0.8],
            [BAR.z + BAR.h + 0.8, 1.1, 2.6],
          ])
            parts.push({
              box: {
                x: x - radius,
                y: PROBE_Y - radius,
                z,
                w: radius * 2,
                d: radius * 2,
                h,
              },
              svg: cylinder({
                x,
                y: PROBE_Y,
                z,
                radius,
                h,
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
