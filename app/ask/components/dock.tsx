import { Still } from "@/components/still";
import {
  etch,
  front,
  paint,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { TASK } from "./tasks";

/**
 * The first answer comes back first: a dock with three slots, a cartridge
 * standing in each, one per task, in its colour. The first task's has
 * finished and risen, its light blinking to say its answer is in; the other
 * two are still seated, their lights steady while they run. The
 * paragraph under it says which is `start` and which is `collect`.
 *
 * x runs along the dock, y from its back (0) to its front (D), z up.
 */

const W = 44;
const D = 14;
const H = 8;
/** The slots along x, and across y. */
const SLOTS: [number, number][] = [
  [4, 15],
  [16.5, 27.5],
  [29, 40],
];
const SLOT_Y: [number, number] = [4.5, 7.5];
/** How much of a seated cartridge shows, and of the one that's risen. */
const SEATED = 4;
const RISEN = 8;
const FIRST = 0;

export function StartCollect() {
  return (
    <Still
      label="A dock with three cartridges, one per task, in orange, blue and yellow. The orange one has finished and risen, its light blinking; the blue and yellow ones are still seated, their lights on."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: H },
        ...SLOTS.map(([x0, x1], n) => ({
          x: x0,
          y: SLOT_Y[0],
          z: H,
          w: x1 - x0,
          d: SLOT_Y[1] - SLOT_Y[0],
          h: n === FIRST ? RISEN : SEATED,
        })),
      ]}
      draw={(iso) => {
        const { slab, quad, face } = iso;
        const parts: Part[] = [];

        // The body: each slot's opening, and in front of it a light: steady while its task runs, blinking once it's done.
        const detail = SLOTS.map(([x0, x1], n) => {
          const light = quad((x0 + x1) / 2 - 0.7, 9.5, 1.4, 0.8, H, "light");
          return (
            quad(x0, SLOT_Y[0], x1 - x0, SLOT_Y[1] - SLOT_Y[0], H) +
            `<g data-accent="${TASK[n]}"${n === FIRST ? ' class="iso-blink"' : ""}>${light}</g>`
          );
        }).join("");
        const body = { x: 0, y: 0, z: 0, w: W, d: D, h: H };
        parts.push({
          box: body,
          svg: slab({
            ...body,
            r: 1.2,
            detail:
              detail +
              face(front(D, 2, W - 2, 1.2, 1.6)) +
              face(side(W, 3, 5.6, 2.6, 3.6)) +
              face(side(W, 6.4, 9, 2.6, 3.6)) +
              iso.ring("right", [W, 11, 3.1], 0.7),
          }),
        });

        for (const [x, y] of [
          [2, 1.5],
          [W - 5, 1.5],
          [2, D - 3.5],
          [W - 5, D - 3.5],
        ]) {
          const foot = { x, y, z: -0.7, w: 3, d: 2, h: 0.7 };
          parts.push({ box: foot, svg: slab(foot) });
        }

        SLOTS.forEach(([x0, x1], n) => {
          const box = {
            x: x0 + 0.4,
            y: SLOT_Y[0] + 0.4,
            z: H,
            w: x1 - x0 - 0.8,
            d: SLOT_Y[1] - SLOT_Y[0] - 0.8,
            h: n === FIRST ? RISEN : SEATED,
          };
          const z1 = box.z + box.h;
          const yf = box.y + box.d;
          const label = face(
            front(yf, box.x + 1.2, box.x + box.w - 1.2, z1 - 3.2, z1 - 0.8),
          );
          const grip = etch(
            iso,
            z1,
            [1, 2, 3].map((v) => [
              box.x + 1 + v * 0.9,
              box.y + 0.3,
              box.x + 1 + v * 0.9,
              yf - 0.3,
            ]),
          );
          parts.push({
            box,
            svg: slab({ ...box, accent: TASK[n], detail: label + grip }),
          });
        });
        return paint(parts);
      }}
    />
  );
}
