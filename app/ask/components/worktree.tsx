import { Still } from "@/components/still";
import type { Box } from "@/.opencode/skills/isometric/scripts/isometric";
import {
  etch,
  front,
  paint,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { TASK } from "./tasks";

/**
 * Changes stay in their own worktree: a four-bay network drive, one drive
 * pulled out of its bay and lit in the writing task's colour (the fix, blue,
 * as in "One request, many subagents"), while the other three stay in. The
 * paragraph under it says what it is.
 *
 * x runs across the front, y from the back (0) to the front (D), z up.
 */

const W = 28.8;
const D = 30;
const H = 24;
/** The bays: how deep they run in from the front, their floor and ceiling, and the frame round them. */
const BAY = { depth: 20, z0: 2.5, z1: 21.5, w: 6, divider: 0.6, wall: 1.5 };
/** Which drive is out, and how far. */
const OUT = { bay: 1, by: 13 };
const FIX = TASK[1];

/** Bay `k`'s left edge. */
const bayX = (k: number) => BAY.wall + k * (BAY.w + BAY.divider);

export function Worktree() {
  return (
    <Still
      label="A network drive with four bays. One drive is pulled out, lit in blue: the task's own worktree, holding its changes. The other three stay in."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: H },
        {
          x: bayX(OUT.bay),
          y: D - BAY.depth + OUT.by,
          z: BAY.z0,
          w: BAY.w,
          d: BAY.depth,
          h: BAY.z1 - BAY.z0,
        },
      ]}
      draw={(iso) => {
        const { slab, ring, face } = iso;
        const y0 = D - BAY.depth;
        const tall = BAY.z1 - BAY.z0;
        const parts: Part[] = [];
        const solid = (box: Box, detail = "") =>
          parts.push({ box, svg: slab({ ...box, detail }) });

        const fan = [W, y0 / 2, H / 2] as const;
        solid(
          { x: 0, y: 0, z: 0, w: W, d: y0, h: H },
          [3.8, 3, 2.2, 1.4, 0.6]
            .map((r) => ring("right", [...fan], r))
            .join("") +
            face(side(W, 0.8, y0 - 0.8, 1, 3)) +
            etch(
              iso,
              H,
              Array.from({ length: 7 }, (_, v) => [
                3,
                1.4 + v * 1.1,
                W - 3,
                1.4 + v * 1.1,
              ]),
            ),
        );
        solid(
          { x: 0, y: y0, z: 0, w: W, d: BAY.depth, h: BAY.z0 },
          ring("left", [W - 2.5, D, BAY.z0 / 2], 0.6),
        );
        solid({ x: 0, y: y0, z: BAY.z1, w: W, d: BAY.depth, h: H - BAY.z1 });
        solid({ x: 0, y: y0, z: BAY.z0, w: BAY.wall, d: BAY.depth, h: tall });
        solid(
          {
            x: W - BAY.wall,
            y: y0,
            z: BAY.z0,
            w: BAY.wall,
            d: BAY.depth,
            h: tall,
          },
          Array.from({ length: 12 }, (_, v) =>
            iso.seg(
              iso.iso(W, y0 + 3 + v * 1.2, BAY.z0 + 5),
              iso.iso(W, y0 + 3 + v * 1.2, BAY.z1 - 5),
            ),
          ).join(""),
        );
        for (const [x, y] of [
          [1.5, 1.5],
          [W - 4.5, 1.5],
          [1.5, D - 4.5],
          [W - 4.5, D - 4.5],
        ])
          solid({ x, y, z: -0.8, w: 3, d: 3, h: 0.8 });
        for (let k = 0; k < 3; k++)
          solid({
            x: bayX(k) + BAY.w,
            y: y0,
            z: BAY.z0,
            w: BAY.divider,
            d: BAY.depth,
            h: tall,
          });

        for (let k = 0; k < 4; k++) {
          const out = k === OUT.bay;
          const box = {
            x: bayX(k) + 0.15,
            y: y0 + (out ? OUT.by : 0),
            z: BAY.z0 + 0.2,
            w: BAY.w - 0.3,
            d: BAY.depth,
            h: tall - 0.4,
          };
          const { x, y, z, w, h } = box;
          const yf = y + BAY.depth;
          let detail =
            face(front(yf, x + 1.2, x + w - 1.2, z + 4, z + h - 1.5)) +
            face(
              front(yf, x + 2.2, x + w - 2.2, z + 1.4, z + 2.4),
              out ? "light" : "etch",
            );
          if (out)
            detail +=
              face(
                side(x + w, y + 1.5, y + BAY.depth - 1.5, z + 2, z + h - 2),
              ) +
              [4, BAY.depth - 4]
                .flatMap((v) => [
                  ring("right", [x + w, y + v, z + 3.5], 0.5),
                  ring("right", [x + w, y + v, z + h - 3.5], 0.5),
                ])
                .join("");
          parts.push({
            box,
            svg: slab({ ...box, accent: out ? FIX : undefined, detail }),
          });
        }
        return paint(parts);
      }}
    />
  );
}
