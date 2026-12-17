import { Still } from "@/components/still";
import { etch, front, side } from "@/components/parts";

/** Exploded processor assembly. Each pair of pin rows shares its socket's footprint. */
export function Socket() {
  const base = { x: -13, y: -11, z: 0, w: 26, d: 22, h: 3 };
  const board = { x: -11, y: -9, z: 10, w: 22, d: 18, h: 0.9, accent: "blue" };
  const chip = {
    x: -8,
    y: -6.5,
    z: 19,
    w: 16,
    d: 13,
    h: 1.6,
    accent: "orange",
  };
  const lid = { x: -6, y: -5, z: 26, w: 12, d: 10, h: 2 };
  return (
    <Still
      label="An exploded processor assembly. A yellow heat spreader and orange chip line up over a blue adapter and a neutral socket."
      frame={[base, board, chip, lid]}
      draw={(iso) => {
        const { slab, quad, ring, cylinder, face } = iso;
        /** The holes take the lower surface's colour. Each pin belongs to the layer above. */
        function contacts(
          y: number,
          count: number,
          floor: number,
          above: { z: number; accent: string },
        ) {
          let holes = "",
            pins = "";
          for (const row of [-y, y]) {
            for (let n = 0; n < count; n++) {
              const x = (n - (count - 1) / 2) * 1.5;
              holes += ring("top", [x, row, floor], 0.34);
              pins += cylinder({
                x,
                y: row,
                z: above.z - 2.85,
                accent: above.accent,
                h: 2.85,
                radius: 0.21,
              });
            }
          }
          return { holes, pins };
        }
        const mounts = (z: number) =>
          [-9.4, 9.4]
            .map((x) =>
              [-7.4, 7.4]
                .map(
                  (y) =>
                    ring("top", [x, y, z], 0.6) + ring("top", [x, y, z], 0.29),
                )
                .join(""),
            )
            .join("");
        const lower = contacts(7.4, 11, 3, board);
        const upper = contacts(5.3, 9, 10.9, chip);
        const socket =
          slab({
            ...base,
            r: 1.35,
            detail:
              quad(-11, -9, 22, 18, 3) +
              quad(-8, -6.5, 16, 13, 3) +
              mounts(3) +
              lower.holes +
              face(front(11, -11, 11, 1.1, 1.6)) +
              face(side(13, -9, 9, 1.1, 1.6)),
          }) + lower.pins;
        const adapter =
          slab({
            ...board,
            r: 0.7,
            detail:
              mounts(10.9) +
              upper.holes +
              quad(-8, -6.5, 16, 13, 10.9) +
              etch(
                iso,
                10.9,
                Array.from({ length: 11 }, (_, n) => n * 1.5 - 7.5).flatMap(
                  (x) => [
                    [x, -8, x, -5.65],
                    [x, 5.65, x, 8],
                  ],
                ),
              ),
          }) + upper.pins;
        const packageTop =
          slab({
            ...chip,
            r: 0.6,
            detail:
              quad(-6, -5, 12, 10, 20.6) +
              ring("top", [-6.95, 5.5, 20.6], 0.38),
          }) +
          slab({
            accent: chip.accent,
            x: -4,
            y: -3,
            z: 20.6,
            w: 8,
            d: 6,
            h: 0.65,
            r: 0.2,
            detail: quad(-3, -2, 6, 4, 21.25),
          });
        const spreader = slab({
          ...lid,
          r: 0.68,
          accent: "yellow",
          detail:
            quad(-5, -4, 10, 8, 28) +
            etch(
              iso,
              28,
              Array.from({ length: 9 }, (_, i) => [i - 4, -3.25, i - 4, 3.25]),
            ),
        });
        return socket + adapter + packageTop + spreader;
      }}
    />
  );
}
