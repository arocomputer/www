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
import {
  rectangle,
  type Point,
  type Role,
} from "@/.opencode/skills/isometric/scripts/isometric";

/**
 * You choose where your code goes: a filter wheel standing in a slot in its
 * stand. Three of its windows hold coloured glass, one per way to run a
 * model that the paragraph names, in its order: a ChatGPT plan, an API key,
 * and your own computer. On the base in front, a dial turns the wheel and a
 * key in each colour picks one.
 *
 * x runs across the wheel, y from the back (0) to the front (D), z up.
 */

const W = 58;
const D = 42;
const BASE = 5;
/** The stand, one solid piece with round ends, centred under the wheel. */
const STAND = { x: 10, y: 8, z: BASE, w: 38, d: 16, h: 7 };
const TOP = STAND.z + STAND.h;
/** How far the slot's rim sits in from the stand's edge, and the slot from its rim. */
const LIP = 3;
const RIM = 1.2;
const WHEEL = { x: W / 2, y: 14, z: TOP + 17.46, radius: 20.5, thick: 4 };
const FACE = WHEEL.y + WHEEL.thick;
/** The wheel goes down into the slot. The front lip hides it below here: as far down as the gap in front of it is wide. */
const SUNK = TOP - (STAND.y + STAND.d - LIP - RIM - FACE);
/** The windows round the wheel, clockwise from the top left; null is empty. */
const GLASS = ["orange", "blue", "yellow", null, null, null];
const COLOURS = ["orange", "blue", "yellow"];
const WINDOW = 4.8;
const REACH = 11.6;
/** The controls along the base's front. */
const KEY = { y: 31, size: 5, h: 1.2 };

/** A disk lying on the wheel's front, its corners counter-clockwise from outside. */
const disk = ([x, y, z]: Point, r: number): Point[] =>
  Array.from({ length: 72 }, (_, k) => {
    const a = (k / 72) * Math.PI * 2;
    return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  });

/** The point on the wheel's front `reach` from its middle, `turn` sixths round from the top. */
const onWheel = (turn: number, reach: number): Point => {
  const a = (turn * Math.PI) / 3;
  return [WHEEL.x + reach * Math.sin(a), FACE, WHEEL.z + reach * Math.cos(a)];
};

export function Wheel() {
  return (
    <Still
      label="A filter wheel standing upright in a slot in its stand, six round windows in it. Three hold coloured glass: orange, blue and yellow. On the base in front are a dial and a key in each colour."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: BASE },
        { x: 8.5, y: WHEEL.y, z: TOP, w: 41, d: WHEEL.thick, h: 38 },
      ]}
      pad={24}
      draw={(iso) => {
        const { slab, face, ring, barrel, cylinder } = iso;

        const base = slab({
          x: 0,
          y: 0,
          z: 0,
          w: W,
          d: D,
          h: BASE,
          r: 3,
          detail:
            face(front(D, 6, 20, 1.6, 3.4)) +
            line(iso, [7.2, D, 2.5], [15, D, 2.5]) +
            ring("left", [W - 8, D, 2.5], 1) +
            ring("left", [W - 12, D, 2.5], 1) +
            Array.from({ length: 9 }, (_, n) =>
              line(iso, [W, 10 + n * 1.6, 1.4], [W, 10 + n * 1.6, 3.6]),
            ).join("") +
            face(side(W, 28, 35, 1.4, 3.6)),
        });

        /** The stand's outline drawn smaller, flat on its top. */
        const inset = (by: number, role: Role) => {
          const d = STAND.d - by * 2;
          return face(
            rectangle(
              STAND.x + by,
              STAND.y + by,
              STAND.w - by * 2,
              d,
              d / 2,
            ).map(([px, py]): Point => [px, py, TOP]),
            role,
          );
        };
        // The slot is wider and longer than the wheel, so a gap shows round it.
        const stand = slab({
          ...STAND,
          r: STAND.d / 2,
          detail:
            inset(LIP, "etch") +
            inset(LIP + RIM, "hollow") +
            [STAND.x + 13, STAND.x + 25]
              .map((x) =>
                screw(iso, "left", [x, STAND.y + STAND.d, BASE + 3.5], 1),
              )
              .join(""),
        });

        const { x, y, z, radius, thick } = WHEEL;
        const middle: Point = [x, FACE, z];
        const windows = GLASS.map((colour, n) => {
          const at = onWheel(n - 1, REACH);
          const seat = ring("left", at, WINDOW + 0.9);
          if (colour)
            return `${seat}<g class="iso-on" data-accent="${colour}">${face(disk(at, WINDOW), "left")}${ring("left", at, WINDOW - 1)}</g>`;
          // An empty window, through which its far edge shows.
          const id = `wheel-window-${n}`;
          const edge = disk(at, WINDOW)
            .map((p, k) => `${k ? "L" : "M"}${iso.iso(...p).join(" ")}`)
            .join("");
          return (
            seat +
            face(disk(at, WINDOW), "hollow") +
            `<clipPath id="${id}"><path d="${edge}Z"/></clipPath>` +
            `<g clip-path="url(#${id})">${face(disk([at[0], y, at[2]], WINDOW), "left")}</g>` +
            ring("left", at, WINDOW, "iso-edge")
          );
        }).join("");
        const wheel = barrel({
          x,
          y,
          z,
          axis: "y",
          radius,
          length: thick,
          floor: SUNK,
          detail:
            grip(iso, {
              x,
              y,
              z,
              axis: "y",
              radius,
              from: 0.9,
              to: thick - 0.9,
              count: 47,
            }) +
            // The notches that stop it at each window, and its screws.
            [0, 1, 2, 3, 4, 5]
              .map((n) =>
                n === 3 ? "" : line(iso, onWheel(n, 18.2), onWheel(n, 19.8)),
              )
              .join("") +
            [0, 1, 2, 4, 5]
              .map((n) => screw(iso, "left", onWheel(n + 0.5, 16.6), 0.8))
              .join("") +
            windows +
            ring("left", middle, 4.6),
        });
        const hub = [
          { y: FACE, radius: 3.4, length: 1 },
          { y: FACE + 1, radius: 2.2, length: 1.6 },
        ]
          .map((part) =>
            barrel({
              x,
              z,
              axis: "y",
              ...part,
              detail:
                part.y === FACE
                  ? ""
                  : ring("left", [x, FACE + 2.6, z], 1.3) +
                    ring("left", [x, FACE + 2.6, z], 0.5),
            }),
          )
          .join("");

        // The controls: a dial, and a key for each colour.
        const controls: Part[] = COLOURS.map((accent, n) => {
          const key = {
            x: 28 + n * 7.5,
            y: KEY.y,
            z: BASE,
            w: KEY.size,
            d: KEY.size,
            h: KEY.h,
          };
          const high = BASE + KEY.h;
          return {
            box: key,
            svg: slab({
              ...key,
              r: 0.8,
              accent,
              detail: ring(
                "top",
                [key.x + KEY.size / 2, KEY.y + KEY.size / 2, high],
                1.2,
              ),
            }),
          };
        });
        const dial = { x: 14, y: KEY.y + KEY.size / 2, z: BASE };
        for (const [z0, r, h] of [
          [BASE, 4.6, 0.8],
          [BASE + 0.8, 3.6, 2.6],
        ])
          controls.push({
            box: { x: dial.x - r, y: dial.y - r, z: z0, w: r * 2, d: r * 2, h },
            svg: cylinder({
              ...dial,
              z: z0,
              radius: r,
              h,
              detail:
                h < 1
                  ? ""
                  : grip(iso, {
                      ...dial,
                      z: z0,
                      axis: "z",
                      radius: r,
                      from: 0.5,
                      to: h - 0.5,
                      count: 15,
                    }) +
                    ring("top", [dial.x, dial.y, z0 + h], 2.6) +
                    etch(iso, z0 + h, [
                      [dial.x, dial.y, dial.x + 1.7, dial.y - 1.7],
                    ]),
            }),
          });
        return base + stand + wheel + hub + paint(controls);
      }}
    />
  );
}
