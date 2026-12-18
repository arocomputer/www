import { Still } from "@/components/still";
import { front, paint, side, type Part } from "@/components/parts";
import { COLOURS } from "./colours";

/**
 * Built for reliability: a distribution panel with one row of circuit
 * breakers sunk into a channel across its front. Three are lit, one per
 * limit the paragraph names, in its order: the deadline, the size cap and
 * the retry. The rest stay grey.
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
const H = 30;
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
        const { slab, face, quad, cylinder, ring } = iso;
        const { x0, x1, z0, z1 } = CHANNEL;

        // The box: a label strip over the channel, a nameplate and a key
        // below it, and vents down its side.
        const box = { x: 0, y: 0, z: 0, w: W, d: D, h: H };
        const shell = slab({
          ...box,
          r: 1.2,
          detail:
            face(front(D, x0, x1, 25.8, 27.6)) +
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
          .map((x) => cylinder({ x, y: 4, z: H, radius: 1.8, h: 2.2 }))
          .join("");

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
                  face(front(yf, x + 1.2, x + WIDTH - 1.2, 11.5, 13.5)) +
                  face(front(yf, x + 1.2, x + WIDTH - 1.2, 21.5, 22.1)),
              }),
            },
            { box: toggle, svg: slab({ ...toggle, accent }) },
          ];
        });

        return shell + glands + inside + paint(proud);
      }}
    />
  );
}
