import { Still } from "@/components/still";

/** A rotary tool changer with its selected tool extended beneath the plate. */
export function Turret() {
  const plate = { x: 0, y: 0, z: 12, radius: 12.5, h: 3 };
  const stations = Array.from({ length: 8 }, (_, n) => {
    const a = ((1 + 2 * n) * Math.PI) / 8;
    return { x: 9.1 * Math.cos(a), y: 9.1 * Math.sin(a), selected: n === 0 };
  }).sort((a, b) => a.x + a.y - b.x - b.y);
  return (
    <Still
      label="A rotary tool changer holds eight bits. One yellow collet extends a bit below the rest."
      frame={[
        { x: -10, y: -10, z: 6, w: 20, d: 20, h: 9 },
        { x: -6, y: -6, z: 15, w: 12, d: 12, h: 5 },
        { x: 6, y: 1, z: 0, w: 4, d: 4, h: 6 },
      ]}
      draw={({ cylinder, ring, seg, iso }) => {
        let underside = "",
          caps = "";
        for (const { x, y, selected } of stations) {
          const z = selected ? 0 : 5;
          const tip = selected ? 0.53 : Math.abs(x) > 6 ? 0.34 : 0.72;
          underside +=
            cylinder({ x, y, z, radius: tip, h: 2.65 }) +
            cylinder({ x, y, z: z + 2.65, radius: 1.08, h: 1.05 }) +
            cylinder({
              x,
              y,
              z: z + 3.7,
              radius: 1.65,
              h: 1.87,
              accent: selected ? "yellow" : undefined,
            }) +
            cylinder({ x, y, z: z + 5.57, radius: 1.26, h: 11.6 - z - 5.57 }) +
            cylinder({ x, y, z: 11.6, radius: 2.12, h: 0.4 });
          caps += cylinder({
            x,
            y,
            z: 15,
            radius: 1.93,
            h: 0.55,
            accent: selected ? "yellow" : undefined,
            detail:
              ring("top", [x, y, 15.55], 1.08) +
              seg(iso(x - 0.75, y, 15.55), iso(x + 0.75, y, 15.55)),
          });
        }
        const indexing = Array.from({ length: 48 }, (_, i) => {
          const a = (i * Math.PI) / 24;
          const tick = (r: number) => iso(r * Math.cos(a), r * Math.sin(a), 15);
          return seg(tick(i % 6 === 0 ? 11.2 : 11.65), tick(12.1));
        }).join("");
        const bolts = Array.from({ length: 6 }, (_, i) => {
          const a = (i * Math.PI) / 3;
          return ring(
            "top",
            [5.1 * Math.cos(a), 5.1 * Math.sin(a), 16.3],
            0.29,
          );
        }).join("");
        return (
          underside +
          cylinder({ ...plate, h: 0.8 }) +
          cylinder({ ...plate, z: 12.8, h: 0.45, radius: 12.18 }) +
          cylinder({
            ...plate,
            z: 13.25,
            h: 1.75,
            detail: indexing + ring("top", [0, 0, 15], 6.8),
          }) +
          caps +
          cylinder({ x: 0, y: 0, z: 15, radius: 5.8, h: 1.3, detail: bolts }) +
          cylinder({
            x: 0,
            y: 0,
            z: 16.3,
            radius: 4.5,
            h: 2.8,
            detail: ring("top", [0, 0, 19.1], 3.8),
          }) +
          cylinder({
            x: 0,
            y: 0,
            z: 19.1,
            radius: 2.56,
            h: 1.05,
            detail:
              ring("top", [0, 0, 20.15], 1.55) +
              ring("top", [0, 0, 20.15], 1.03),
          })
        );
      }}
    />
  );
}
