import { Still } from "@/components/still";
import { front, side } from "@/components/parts";
import type { Point } from "@/.agents/skills/isometric/scripts/isometric";

/** A communications satellite with two folding solar wings and a steered reflector. */
export function Satellite() {
  const bus = { x: -5.5, y: -5, z: -5, w: 11, d: 10, h: 10 };
  const root = 12.6;
  const wing = { w: 18.8, d: 8, h: 6.4, y: -4, z: -3.2 };
  return (
    <Still
      label="A communications satellite with two blue solar arrays, a gold-trimmed instrument body and a dish on a swivelling mount."
      frame={[
        { ...wing, x: -root - wing.w },
        { ...wing, x: root },
        bus,
        { x: -5, y: -7, z: 6, w: 12, d: 12, h: 10 },
        { x: -3, y: -3, z: -10.5, w: 6, d: 6, h: 5 },
      ]}
      draw={({ iso, slab, cylinder, extrude, quad, ring, face, seg }) => {
        /** The panels, hinges and drive arms share one plane tilted about the shaft. */
        const point = (x: number, y: number, depth = 0): Point => [
          x,
          y,
          -0.8 * y - depth,
        ];

        /** Three hinged sections carry a continuous grid of photovoltaic cells. */
        function wingPanels(sign: -1 | 1) {
          const panel = (
            x: number,
            y: number,
            w: number,
            d: number,
          ): Point[] => [
            point(x, y),
            point(x + w, y),
            point(x + w, y + d),
            point(x, y + d),
          ];
          const line = (x: number, y: number, u: number, v: number) =>
            seg(iso(...point(x, y)), iso(...point(u, v)));
          let panels = "",
            hinges = "";
          for (let i = 0; i < 3; i++) {
            const x = sign * (root + 3 + i * 6.4) - 3;
            if (i > 0) {
              const seam = sign * (root + i * 6.4 - 0.2);
              for (const offset of [-2.9, 2.9]) {
                hinges += face(
                  panel(seam - 0.55, offset - 0.35, 1.1, 0.7),
                  "top",
                );
              }
            }
            const top = panel(x, -4, 6, 8);
            const [, b, c, d] = top;
            const edge = point(x + 6, 4, 0.45);
            panels += face([d, c, edge, point(x, 4, 0.45)], "left");
            panels += face([b, point(x + 6, -4, 0.45), edge, c], "right");
            panels += face(top, "top");
            panels += face(panel(x + 0.3, -3.7, 5.4, 7.4));
            for (let k = 1; k < 4; k++) {
              const u = x + 0.3 + 1.35 * k;
              panels += line(u, -3.7, u, 3.7);
            }
            for (let k = 1; k < 7; k++) {
              const v = -3.7 + (k * 7.4) / 7;
              panels += line(x + 0.3, v, x + 5.7, v);
            }
          }
          return `<g class="iso-on" data-accent="blue">${panels}${hinges}</g>`;
        }

        /** Each pair of braces carries the inner panel at its two attachment points. */
        function drive(sign: -1 | 1) {
          let braces = "";
          for (const y of [-2.9, 2.9]) {
            const rod = [
              point(sign * 8, -0.22),
              point(sign * root, y - 0.22),
              point(sign * root, y + 0.22),
              point(sign * 8, 0.22),
            ];
            braces += face(sign > 0 ? rod : rod.reverse(), "left");
          }
          const beam = (x: number, length: number, size: number) =>
            slab({
              x: sign > 0 ? x : -x - length,
              y: -size / 2,
              z: -size / 2,
              w: length,
              d: size,
              h: size,
              r: 0.1,
            });
          const shaft =
            beam(5.5, 0.65, 3.6) +
            beam(6.15, 0.8, 2.6) +
            beam(6.95, 1.75, 1.25);
          return sign > 0 ? braces + shaft : shaft + braces;
        }

        /** A chamfered deck with a narrow protective rim above and below the bus. */
        function deck(z: number, h: number, lip: number, detail = "") {
          const x = 5.5 + lip,
            y = 5 + lip;
          return extrude(
            [
              [-x + 1, -y],
              [x - 1, -y],
              [x, -y + 1],
              [x, y - 1],
              [x - 1, y],
              [-x + 1, y],
              [-x, y - 1],
              [-x, -y + 1],
            ],
            z,
            h,
            { detail },
          );
        }

        const propulsion =
          cylinder({ x: 0, y: 0, z: -10.5, radius: 2.5, h: 0.45 }) +
          cylinder({ x: 0, y: 0, z: -10.05, radius: 2.2, h: 1.4 }) +
          cylinder({ x: 0, y: 0, z: -8.65, radius: 1.65, h: 1.1 }) +
          cylinder({ x: 0, y: 0, z: -7.55, radius: 2.65, h: 1.15 }) +
          cylinder({ x: 0, y: 0, z: -6.4, radius: 3.35, h: 0.9 }) +
          deck(-5.5, 0.7, 0.32);

        let vents = "";
        for (let i = 0; i < 7; i++)
          vents += face(
            front(5.35, -2.6, 2.6, -2.6 + i * 0.8, -2.25 + i * 0.8),
          );
        const radiator = slab({
          x: -3.15,
          y: 5,
          z: -3.25,
          w: 6.3,
          d: 0.35,
          h: 6.5,
          r: 0.1,
          detail: vents,
        });
        const insulation =
          [-4.25, 3.25]
            .map((x) =>
              slab({
                x,
                y: 5,
                z: -4.4,
                w: 1,
                d: 0.18,
                h: 8.8,
                accent: "yellow",
              }),
            )
            .join("") +
          [-3.8, 2.25]
            .map((y) =>
              slab({
                x: 5.5,
                y,
                z: -4.4,
                w: 0.2,
                d: 1.55,
                h: 8.8,
                accent: "yellow",
                detail: face(side(5.7, y + 0.24, y + 1.31, -3.95, 3.95)),
              }),
            )
            .join("");
        const bolts = [-4.4, 4.4]
          .flatMap((x) =>
            [-3.9, 3.9].map((y) => ring("top", [x, y, 5.55], 0.23)),
          )
          .join("");
        const body =
          deck(
            -4.8,
            9.6,
            0,
            face(front(5, -3.45, 3.45, -3.6, 3.6)) +
              face(side(5.5, -2, 2, -3.75, 3.75)),
          ) +
          insulation +
          radiator +
          deck(4.8, 0.75, 0.32, bolts + quad(-3.5, -3.4, 7, 6.8, 5.55));

        const mount =
          cylinder({ x: 0, y: 0, z: 5.55, h: 0.8, radius: 3.1 }) +
          cylinder({ x: 0, y: 0, z: 6.35, h: 2.1, radius: 1.75 }) +
          cylinder({ x: 0, y: 0, z: 8.45, h: 0.5, radius: 2.2 });

        /** The tilted rim projects to an ellipse. Three stays meet at the feed above its centre. */
        function reflector() {
          const [x, y] = iso(0, 0, 8.95);
          const r = iso(0, 0, 0)[1] - iso(0, 0, 7.45)[1];
          const h = r * 0.42;
          const bowl = `M${-r} 0 C${-r} ${h * 1.8} ${r} ${h * 1.8} ${r} 0`;
          const feed = "M-4 -6H4V0L7 7Q0 11 -7 7L-4 0Z";
          return `<g transform="translate(${x} ${y}) rotate(27) translate(0 ${-r * 0.46})">
            <path class="iso-right" d="${bowl}Z"/>
            <path class="iso-edge" d="${bowl}"/>
            <ellipse class="iso-top" rx="${r}" ry="${h}"/>
            <ellipse class="iso-edge" rx="${r}" ry="${h}"/>
            <ellipse class="iso-etch" rx="${r - 3}" ry="${h - 2}"/>
            <ellipse class="iso-etch" cy="${h * 0.45}" rx="${r * 0.24}" ry="${h * 0.24}"/>
            <path class="iso-edge" d="M${-0.85 * r} ${-0.18 * r} L0 ${-0.67 * r} L${0.85 * r} ${-0.18 * r} M0 ${-0.67 * r} V${h}"/>
            <g class="iso-on" data-accent="yellow" transform="translate(0 ${-0.67 * r})">
              <path class="iso-left" d="${feed}"/>
              <path class="iso-edge" d="${feed}"/>
              <ellipse class="iso-top" cy="-6" rx="4" ry="1.8"/>
              <ellipse class="iso-edge" cy="-6" rx="4" ry="1.8"/>
              <path class="iso-etch" d="M-4 0Q0 3 4 0"/>
            </g>
          </g>`;
        }
        return (
          wingPanels(-1) +
          drive(-1) +
          propulsion +
          body +
          mount +
          reflector() +
          drive(1) +
          wingPanels(1)
        );
      }}
    />
  );
}
