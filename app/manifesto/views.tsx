import { Shapes } from "@/components/shapes";
import { draw, lens, type Pose } from "@/components/solids";
import { assembled } from "@/components/workshop";
import styles from "./views.module.css";

/**
 * The finished plane from the homepage, small, seen from four sides in a row
 * over the manifesto's title, left to right: from the front left, from the
 * side, from behind, and from above. Each is the same geometry the homepage
 * builds, fitted to its own space and standing on the page by itself. It's
 * drawn on the server; nothing here moves.
 */

const DEG = Math.PI / 180;
const W = 120;
const H = 80;
const PAD = 4;

/** Where the plane sits: on the ground at the origin, nose along +x. */
const AT: Pose = { at: [0, 0, 0], heading: 0, pitch: 0, roll: 0 };
const PLANE = assembled(AT);

/** The four views: a name for each and the camera's bearing and height (degrees). */
const VIEWS = [
  { name: "From the front left", bearing: -40, height: 24 },
  { name: "From the side", bearing: -90, height: 8 },
  { name: "From behind", bearing: -160, height: 22 },
  { name: "From above", bearing: -120, height: 62 },
];

/** One view of the plane, fitted to its space. */
function View({ bearing, height }: { bearing: number; height: number }) {
  const camera = lens(bearing * DEG, height * DEG);
  const points = PLANE.flatMap((solid) =>
    solid.points.map((p) => camera.project(p)),
  );
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  const zoom = Math.min((W - 2 * PAD) / (x1 - x0), (H - 2 * PAD) / (y1 - y0));
  const tx = W / 2 - (zoom * (x0 + x1)) / 2;
  const ty = H / 2 - (zoom * (y0 + y1)) / 2;
  return (
    <g transform={`matrix(${zoom} 0 0 ${zoom} ${tx} ${ty})`}>
      <Shapes shapes={draw(PLANE, camera)} />
    </g>
  );
}

export function Views() {
  return (
    <figure className={styles.views}>
      {VIEWS.map((view) => (
        <svg
          key={view.name}
          className={styles.view}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`The small wooden plane from the homepage, ${view.name.toLowerCase()}.`}
        >
          <View bearing={view.bearing} height={view.height} />
        </svg>
      ))}
    </figure>
  );
}
