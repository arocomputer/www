import { Still } from "@/components/still";
import {
  front,
  grip,
  line,
  paint,
  screw,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { COLOURS } from "./colours";

/**
 * Built for reliability: a distribution panel with one row of circuit
 * breakers sunk into a channel across its front. Three are lit, one per
 * limit the paragraph names, in its order: the deadline, the size cap and
 * the retry. The rest stay grey. Above them are the main switch, a meter and
 * a pilot lamp for each lit breaker, and the cables come in at the top.
 *
 * The box is one solid, so its outside has no seams. The channel is drawn
 * into it: everything inside it (its back wall, its floor, its left end
 * and the breakers' bodies) is clipped to the opening, and only the
 * breakers' fronts, standing proud of the plate, are drawn outside it.
 *
 * x runs along the panel, y from its back (0) to its front (D), z up.
 */

const W = 64;
const D = 12;
const H = 39;
/** How deep the channel is cut into the front. */
const DEPTH = 3;
const BACK = D - DEPTH;
/** The channel across the front: its ends along x and its floor and ceiling. */
const CHANNEL = { x0: 4, x1: W - 4, z0: 10, z1: 24 };
/** The room left at each end of the channel, beside the first and last breaker. */
const MARGIN = 2.5;
/** The breakers: how many, how wide, and how far they stand out of the plate. */
const COUNT = 8;
const WIDTH = 5.8;
const PROUD = 2.5;
const PITCH = (CHANNEL.x1 - CHANNEL.x0 - 2 * MARGIN) / COUNT;
/** Which breakers are lit, in COLOURS order. */
const LIT = [1, 2, 3];

export function Panel() {
  return (
    <Still
      label="A distribution panel with a row of eight circuit breakers sunk into a channel across its front. Three are lit, orange, blue and yellow; the rest are grey."
      frame={[{ x: 0, y: 0, z: 0, w: W, d: D + PROUD + 1, h: H }]}
      draw={(iso) => {
        const { slab, face, quad, cylinder, ring, barrel } = iso;
        const { x0, x1, z0, z1 } = CHANNEL;

        // The box: a label strip over the channel, a nameplate and a key
        // below it, and vents down its side.
        const box = { x: 0, y: 0, z: 0, w: W, d: D, h: H };
        const shell = slab({
          ...box,
          r: 1.2,
          detail:
            face(front(D, x0, x1, 25.6, 27.4)) +
            Array.from({ length: COUNT - 1 }, (_, k) => {
              const x = x0 + MARGIN + (k + 1) * PITCH;
              return line(iso, [x, D, 25.6], [x, D, 27.4]);
            }).join("") +
            // The meter: its window, its figures and its scale.
            face(front(D, 17, 33, 29.6, 36.4)) +
            face(front(D, 18, 32, 30.6, 35.4)) +
            [19.4, 22, 24.6]
              .map((x) => face(front(D, x, x + 1.8, 32.2, 34.4)))
              .join("") +
            Array.from({ length: 12 }, (_, n) =>
              line(
                iso,
                [19.4 + n, D, 31.2],
                [19.4 + n, D, n % 4 ? 31.5 : 31.8],
              ),
            ).join("") +
            face(front(D, 36.4, 57.6, 29.6, 36.4)) +
            [
              [2.2, 2.2],
              [W - 2.2, 2.2],
              [2.2, H - 2.2],
              [W - 2.2, H - 2.2],
            ]
              .map(([x, z]) => screw(iso, "left", [x, D, z], 0.8))
              .join("") +
            [3, H - 3]
              .map((z) => screw(iso, "right", [W, D / 2, z], 0.8))
              .join("") +
            face(front(D, 5, 21, 2, 6)) +
            face(front(D, 7, 16, 4.3, 4.9)) +
            face(front(D, 7, 12, 3, 3.6)) +
            ring("left", [W - 8, D, 4.4], 1.4) +
            ring("left", [W - 8, D, 4.4], 0.5) +
            [0, 1, 2, 3, 4]
              .map((k) => face(side(W, 2 + k * 1.3, 2.7 + k * 1.3, 6, H - 6)))
              .join(""),
        });

        const glands = [12, 26, 38, 52]
          .map((x) => {
            const nut = { x, y: 5, z: H, radius: 2.6 };
            return (
              cylinder({
                ...nut,
                h: 2,
                detail: grip(iso, {
                  ...nut,
                  axis: "z",
                  from: 0.3,
                  to: 1.7,
                  count: 7,
                }),
              }) +
              cylinder({ x, y: 5, z: H + 2, radius: 1.7, h: 1 }) +
              cylinder({ x, y: 5, z: H + 3, radius: 1.1, h: 3.4 })
            );
          })
          .join("");

        // The main switch, and a pilot lamp over each lit breaker's colour.
        const main = { x: 10, y: D, z: 33, axis: "y" } as const;
        const knob =
          barrel({ ...main, radius: 3.6, length: 0.8 }) +
          barrel({
            ...main,
            y: D + 0.8,
            radius: 2.7,
            length: 1.8,
            detail:
              grip(iso, {
                ...main,
                y: D + 0.8,
                radius: 2.7,
                from: 0.3,
                to: 1.5,
                count: 13,
              }) + line(iso, [10, D + 2.6, 33.4], [10, D + 2.6, 35.2]),
          });
        const lamps = COLOURS.map((accent, n) => {
          const lamp = { x: 40.6 + n * 6.4, y: D, z: 33, axis: "y" } as const;
          return (
            barrel({ ...lamp, radius: 2.2, length: 0.6 }) +
            barrel({
              ...lamp,
              y: D + 0.6,
              radius: 1.5,
              length: 1.2,
              accent,
              detail: ring("left", [lamp.x, D + 1.8, lamp.z], 0.8),
            })
          );
        }).join("");

        const breakers = Array.from({ length: COUNT }, (_, k) => {
          const x = x0 + MARGIN + k * PITCH + (PITCH - WIDTH) / 2;
          const lit = LIT.indexOf(k);
          return { x, accent: lit < 0 ? undefined : COLOURS[lit] };
        });

        // Inside the channel, back to front, clipped to its opening.
        const opening = [
          iso.iso(x0, D, z0),
          iso.iso(x0, D, z1),
          iso.iso(x1, D, z1),
          iso.iso(x1, D, z0),
        ]
          .map(([sx, sy], n) => `${n ? "L" : "M"}${sx} ${sy}`)
          .join("");
        const inner: Part[] = breakers.map(({ x, accent }) => {
          const body = { x, y: BACK, z: z0, w: WIDTH, d: DEPTH, h: z1 - z0 };
          return { box: body, svg: slab({ ...body, accent }) };
        });
        const inside =
          `<clipPath id="panel-channel"><path d="${opening}Z"/></clipPath>` +
          `<g clip-path="url(#panel-channel)">` +
          face(front(BACK, x0, x1, z0, z1), "left") +
          quad(x0, BACK, x1 - x0, DEPTH, z0, "top") +
          face(side(x0, BACK, D, z0, z1), "right") +
          paint(inner) +
          `</g>` +
          `<path class="iso-edge" d="${opening}Z"/>`;

        // The breakers' fronts, standing out of the plate: a window, a
        // line for the rating, and the toggle, up.
        const proud: Part[] = breakers.flatMap(({ x, accent }) => {
          const face_ = { x, y: D, z: z0, w: WIDTH, d: PROUD, h: z1 - z0 };
          const yf = D + PROUD;
          const toggle = {
            x: x + 1,
            y: yf,
            z: 16.5,
            w: WIDTH - 2,
            d: 1.4,
            h: 1.8,
          };
          return [
            {
              box: face_,
              svg: slab({
                ...face_,
                accent,
                detail:
                  screw(iso, "left", [x + WIDTH / 2, yf, 11.5], 0.8) +
                  screw(iso, "left", [x + WIDTH / 2, yf, 22.5], 0.8) +
                  face(front(yf, x + 0.9, x + WIDTH - 0.9, 13.4, 20.6)) +
                  line(iso, [x + 1.8, yf, 14.6], [x + WIDTH - 1.8, yf, 14.6]),
              }),
            },
            { box: toggle, svg: slab({ ...toggle, accent }) },
          ];
        });

        return shell + glands + knob + lamps + inside + paint(proud);
      }}
    />
  );
}
