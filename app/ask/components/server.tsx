import { Still } from "@/components/still";
import {
  etch,
  front,
  paint,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { TASK } from "./tasks";

/**
 * One request, many subagents: a 1U server with its lid off. Behind its
 * drive sleds and row of fans, three processors stand on the board, each
 * with its memory, and their heatsinks are lit, one per task, in its colour.
 * The paragraph under it says what they are.
 *
 * x runs across the server, y from its back (0) to its front (D), z up.
 */

/**
 * The three tasks' models, in TASK order: each maker's newest in the
 * models.dev catalog Ask reads (checked December 2026), named as the catalog
 * shows them.
 */
const MODELS = ["GPT-6.2 Astra", "Claude Opus 5.5", "GLM-5.4"];

const W = 88;
const D = 70;
const H = 4.4;
const FLOOR = 0.6;
const WALL = 0.6;
const BOARD = FLOOR + 0.3;
/** Each processor's middle across the board, and how far back it sits. */
const CPUS = [12, 30, 48];
const CPU_Y = 37;

export function OneRequest() {
  return (
    <Still
      label={`A server with its lid off. On its board, three processors, their heatsinks lit in orange, blue and yellow: one subagent per task, each on its own model, here ${MODELS.join(", ")}.`}
      frame={[{ x: -3, y: 0, z: 0, w: W + 6, d: D, h: H }]}
      draw={(iso) => {
        const { slab, openBox, quad, ring, face } = iso;
        const shell = openBox({
          x: 0,
          y: 0,
          w: W,
          d: D,
          h: H,
          wall: WALL,
          floor: FLOOR,
        });
        const parts: Part[] = [];

        for (let k = 0; k < 8; k++) {
          const x = 4 + k * 10;
          const box = { x, y: 55, z: FLOOR, w: 9, d: D - WALL - 55, h: 2.8 };
          const top = FLOOR + 2.8;
          parts.push({
            box,
            svg:
              slab(box) +
              quad(x + 1, D - WALL - 3, 7, 2, top) +
              etch(
                iso,
                top,
                [1, 2, 3, 4, 5].map((v) => [
                  x + 1.5 + v * 1.1,
                  57,
                  x + 1.5 + v * 1.1,
                  63,
                ]),
              ),
          });
        }

        for (let k = 0; k < 7; k++) {
          const x = 1.6 + k * 12.1;
          const box = { x, y: 47, z: FLOOR, w: 11, d: 4, h: 3.6 };
          parts.push({
            box,
            svg:
              slab(box) +
              ring("left", [x + 5.5, 51, FLOOR + 1.8], 1.5) +
              ring("left", [x + 5.5, 51, FLOOR + 1.8], 0.5) +
              etch(
                iso,
                FLOOR + 3.6,
                [1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => [
                  x + v * 1.1,
                  47.6,
                  x + v * 1.1,
                  50.4,
                ]),
              ),
          });
        }

        parts.push({
          box: { x: 2, y: 2, z: FLOOR, w: 60, d: 43, h: 0.3 },
          svg: slab({ x: 2, y: 2, z: FLOOR, w: 60, d: 43, h: 0.3 }),
        });
        for (const x of [8, 22, 38]) {
          const box = { x, y: 3.5, z: BOARD, w: 3, d: 3, h: 0.5 };
          parts.push({
            box,
            svg: slab(box) + quad(x + 0.7, 4.2, 1.6, 1.6, BOARD + 0.5),
          });
        }
        const riser = { x: 54.5, y: 8, z: BOARD, w: 2, d: 32, h: 0.8 };
        const card = { x: 55.1, y: 8.5, z: BOARD + 0.8, w: 0.8, d: 31, h: 3.1 };
        parts.push(
          { box: riser, svg: slab(riser) },
          { box: card, svg: slab(card) },
        );

        CPUS.forEach((cx, n) => {
          const socket = {
            x: cx - 6,
            y: CPU_Y - 6,
            z: BOARD,
            w: 12,
            d: 12,
            h: 0.5,
          };
          const sink = {
            x: cx - 5.4,
            y: CPU_Y - 5.4,
            z: BOARD + 0.5,
            w: 10.8,
            d: 10.8,
            h: 2.6,
          };
          const top = sink.z + sink.h;
          parts.push(
            { box: socket, svg: slab(socket) },
            {
              box: sink,
              svg: slab({
                ...sink,
                accent: TASK[n],
                detail: etch(
                  iso,
                  top,
                  Array.from({ length: 9 }, (_, v) => [
                    sink.x + 0.6 + v * 1.2,
                    sink.y + 0.6,
                    sink.x + 0.6 + v * 1.2,
                    sink.y + 10.2,
                  ]),
                ),
              }),
            },
          );
          for (let j = 0; j < 4; j++) {
            const x = cx - 4.5 + j * 3;
            const slot = { x: x - 0.6, y: 8, z: BOARD, w: 1.2, d: 20, h: 0.6 };
            const stick = {
              x: x - 0.25,
              y: 8.6,
              z: BOARD + 0.6,
              w: 0.5,
              d: 18.8,
              h: 2.5,
            };
            parts.push(
              { box: slot, svg: slab(slot) },
              { box: stick, svg: slab(stick) },
            );
          }
        });

        for (const x of [66, 76.4]) {
          const box = { x, y: WALL, z: FLOOR, w: 10, d: 40, h: 3.4 };
          const top = FLOOR + 3.4;
          parts.push({
            box,
            svg:
              slab(box) +
              quad(x + 1.5, 28, 7, 9, top) +
              etch(
                iso,
                top,
                [1, 2, 3, 4, 5, 6].map((v) => [
                  x + 2.2,
                  28 + v * 1.3,
                  x + 7.8,
                  28 + v * 1.3,
                ]),
              ) +
              quad(x + 1.5, 4, 7, 6, top),
          });
        }

        const bays = Array.from({ length: 8 }, (_, k) =>
          face(front(D, 4 + k * 10, 13 + k * 10, FLOOR + 0.6, H - 0.6)),
        ).join("");
        const ears = [-3, W]
          .map((x) => slab({ x, y: D - 0.5, z: 0, w: 3, d: 0.5, h: H }))
          .join("");
        return (
          shell.back +
          paint(parts) +
          shell.front +
          bays +
          ring("left", [84.5, D, H / 2], 0.7) +
          face(front(D, 85.6, 86.4, H / 2 - 0.25, H / 2 + 0.25), "light") +
          ears
        );
      }}
    />
  );
}
