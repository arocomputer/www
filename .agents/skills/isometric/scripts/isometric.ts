/**
 * A small isometric kernel: it projects world points to the screen and
 * draws solids as SVG markup, each face carrying its shading role as a
 * class. It has no dependencies and uses only erasable TypeScript, so
 * Node 22.18+ runs it as is, and a bundler imports it like any module.
 *
 * World: x runs to the lower right on screen, y to the lower left, z up.
 * The eye looks down from the corner with the largest x, y and z, so a box
 * shows its top, its +y face ("left") and its +x face ("right").
 *
 * Use: `fit` every box the drawing can hold, `createIso` from its scale and
 * origin, then paint the solids that `depthSort` orders, back to front.
 * Style the roles with `STYLE`.
 */

/** A world point. */
export type Point = [number, number, number];
/** A screen point, in px. */
export type Screen = [number, number];
/** An axis-aligned box: its least corner, then its size along x, y and z. */
export type Box = {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
};
/** A face's shading role. */
export type Role = "top" | "left" | "right" | "etch" | "light";
/**
 * A solid's options. `accent` paints it in the accent, for the parts the
 * data or text is about: `true` for `--iso-accent`, or a name the host's
 * CSS maps to a colour with `[data-accent="name"]`. `detail` is markup
 * drawn on its faces (from `quad`, `ring`, `face`, `seg`), kept in its
 * group so it paints with it and takes its accent.
 */
export type Lit = { accent?: boolean | string; detail?: string };

const group = (accent: Lit["accent"]) =>
  `class="iso-solid${accent ? " iso-on" : ""}"` +
  (typeof accent === "string" ? ` data-accent="${accent}"` : "");
/** A face a flat mark or text can lie on. */
export type Plane = "top" | "left" | "right";

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** A world point on screen at scale 1, origin 0. */
function project(x: number, y: number, z: number): Screen {
  return [(x - y) * COS, (x + y) * SIN - z];
}

function corners({ x, y, z = 0, w, d, h }: Box): Point[] {
  const out: Point[] = [];
  for (const i of [0, 1])
    for (const j of [0, 1])
      for (const k of [0, 1]) out.push([x + i * w, y + j * d, z + k * h]);
  return out;
}

/** The convex outline of screen points, counter-clockwise. */
function hull(points: Screen[]): Screen[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: Screen, a: Screen, b: Screen) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: Screen[]) => {
    const out: Screen[] = [];
    for (const p of list) {
      while (
        out.length >= 2 &&
        turn(out[out.length - 2], out[out.length - 1], p) <= 0
      )
        out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/**
 * Where the boxes' weight sits on screen at scale 1: the middle of each
 * box's outline, weighted by its area. Thin parts that stick out, such as a
 * drawer or a cable, barely move it, where they would move the bounding box.
 */
function weight(boxes: Box[]): Screen {
  let [sx, sy, total] = [0, 0, 0];
  for (const box of boxes) {
    const ring = hull(corners(box).map((p) => project(...p)));
    let [ax, ay, area] = [0, 0, 0];
    ring.forEach(([x0, y0], i) => {
      const [x1, y1] = ring[(i + 1) % ring.length];
      const cross = x0 * y1 - x1 * y0;
      area += cross / 2;
      ax += (x0 + x1) * cross;
      ay += (y0 + y1) * cross;
    });
    if (!area) continue;
    sx += (ax / (6 * area)) * Math.abs(area);
    sy += (ay / (6 * area)) * Math.abs(area);
    total += Math.abs(area);
  }
  return [sx / total, sy / total];
}

/**
 * The scale and origin that fit every box into `width` px with `pad` round
 * it, and the frame's height: `height`, or what the boxes need. In a frame
 * of fixed height, the drawing is centred optically: the boxes' weight (pass
 * the main parts, not one box round everything) sits a little above the
 * middle, as long as nothing comes closer than half the pad to an edge.
 * Pass each part at every place it can be; for a cylinder, its bounding box.
 */
export function fit(
  boxes: Box[],
  { width, height, pad = 16 }: { width: number; height?: number; pad?: number },
) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const box of boxes)
    for (const p of corners(box)) {
      const [sx, sy] = project(...p);
      [x0, y0, x1, y1] = [
        Math.min(x0, sx),
        Math.min(y0, sy),
        Math.max(x1, sx),
        Math.max(y1, sy),
      ];
    }
  let scale = (width - 2 * pad) / (x1 - x0);
  if (!height)
    return {
      scale,
      origin: [pad - x0 * scale, pad - y0 * scale] as Screen,
      width,
      height: Math.ceil((y1 - y0) * scale + 2 * pad),
    };
  scale = Math.min(scale, (height - 2 * pad) / (y1 - y0));
  const [wx, wy] = weight(boxes);
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(Math.max(v, lo), hi);
  const margin = pad / 2;
  return {
    scale,
    origin: [
      clamp(
        width / 2 - wx * scale,
        margin - x0 * scale,
        width - margin - x1 * scale,
      ),
      clamp(
        height * 0.48 - wy * scale,
        margin - y0 * scale,
        height - margin - y1 * scale,
      ),
    ] as Screen,
    width,
    height,
  };
}

/**
 * Paint order for boxes, back to front. One box is behind another when it
 * ends before the other starts along x, y or z; boxes that overlap on
 * every axis (which a drawing shouldn't have) fall back to their middles.
 */
export function depthSort<T>(
  items: T[],
  boxOf: (item: T) => Box = (i) => i as Box,
): T[] {
  const boxes = items.map(boxOf);
  const behind = (a: Box, b: Box) =>
    a.x + a.w <= b.x + 1e-9 ||
    a.y + a.d <= b.y + 1e-9 ||
    (a.z ?? 0) + a.h <= (b.z ?? 0) + 1e-9;
  const after: number[][] = items.map(() => []);
  const waiting = items.map(() => 0);
  for (let a = 0; a < items.length; a++)
    for (let b = 0; b < items.length; b++)
      if (
        a !== b &&
        behind(boxes[a], boxes[b]) &&
        !behind(boxes[b], boxes[a])
      ) {
        after[a].push(b);
        waiting[b]++;
      }
  const depth = (b: Box) =>
    b.x + b.w / 2 + b.y + b.d / 2 + (b.z ?? 0) + b.h / 2;
  const left = new Set(items.keys());
  const order: T[] = [];
  while (left.size) {
    let next = [...left].find((i) => waiting[i] === 0);
    next ??= [...left].sort((a, b) => depth(boxes[a]) - depth(boxes[b]))[0];
    left.delete(next);
    order.push(items[next]);
    for (const b of after[next]) waiting[b]--;
  }
  return order;
}

/** The roles' look, as CSS: set --iso-surface, --iso-ink and --iso-accent from the host's tokens. */
export const STYLE = `
.iso { --iso-surface: #fff; --iso-ink: #111; --iso-accent: var(--iso-ink); stroke-linejoin: round; stroke-linecap: round; }
.iso-top { --fill: var(--iso-surface); }
.iso-left { --fill: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 3%); }
.iso-right { --fill: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 7%); }
.iso-on .iso-top { --fill: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 8%); }
.iso-on .iso-left { --fill: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 16%); }
.iso-on .iso-right { --fill: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 26%); }
.iso-top, .iso-left, .iso-right { fill: var(--fill); stroke: var(--fill); stroke-width: 0.5; }
.iso-edge { fill: none; stroke: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 32%); stroke-width: 1; }
.iso-on .iso-edge { stroke: var(--iso-accent); }
.iso-etch { fill: none; stroke: color-mix(in oklab, var(--iso-surface), var(--iso-ink) 16%); stroke-width: 1; }
.iso-on .iso-etch { stroke: color-mix(in oklab, var(--iso-surface), var(--iso-accent) 60%); }
.iso-light { fill: var(--iso-accent); stroke: none; }
`;

/** A closed outline in the x–y plane, counter-clockwise, its corners rounded to `r`. */
function rectangle(
  x: number,
  y: number,
  w: number,
  d: number,
  r = 0,
): [number, number][] {
  r = Math.min(r, w / 2, d / 2);
  if (r <= 0)
    return [
      [x, y],
      [x + w, y],
      [x + w, y + d],
      [x, y + d],
    ];
  const out: [number, number][] = [];
  const arcs: [number, number, number][] = [
    [x + w - r, y + r, -90],
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 90],
    [x + r, y + r, 180],
  ];
  for (const [cx, cy, from] of arcs)
    for (let k = 0; k <= 6; k++) {
      const a = ((from + k * 15) * Math.PI) / 180;
      out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  return out;
}

/**
 * The projection for one drawing, and its drawing helpers bound to it. Each
 * helper returns SVG markup; paint solids in `depthSort` order, inside an
 * element with the `iso` class.
 */
export function createIso({ scale = 1, origin = [0, 0] as Screen } = {}) {
  /** One world point on screen. */
  const iso = (x: number, y: number, z = 0): Screen => {
    const [sx, sy] = project(x, y, z);
    return [r2(origin[0] + sx * scale), r2(origin[1] + sy * scale)];
  };
  const at = (p: Point) => iso(...p).join(" ");
  const poly = (points: Point[], cls: string) =>
    `<polygon class="${cls}" points="${points.map(at).join(" ")}"/>`;
  const outline = (points: Point[], closed = false) =>
    `M${points.map(at).join("L")}${closed ? "Z" : ""}`;

  /** Whether a polygon, its corners counter-clockwise from outside, faces the eye at +x, +y, +z. */
  const facesEye = ([a, b, c]: Point[]) => {
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    return uy * vz - uz * vy + (uz * vx - ux * vz) + (ux * vy - uy * vx) > 1e-9;
  };

  /**
   * An upright prism: `outline` in the x–y plane (convex, or nearly), from
   * z to z + h. It paints the sides that face the eye, its top, and its
   * edges: the top's outline, the bottom's visible run, its silhouette, and
   * every sharp corner between.
   */
  function prism(
    points: [number, number][],
    z: number,
    h: number,
    { accent, detail = "" }: Lit = {},
  ) {
    let area = 0;
    points.forEach(([x, y], i) => {
      const [qx, qy] = points[(i + 1) % points.length];
      area += x * qy - qx * y;
    });
    const ring = area < 0 ? [...points].reverse() : points;
    const count = ring.length;
    const normal = (i: number) => {
      const [px, py] = ring[i];
      const [qx, qy] = ring[(i + 1) % count];
      const len = Math.hypot(qx - px, qy - py) || 1;
      return [(qy - py) / len, -(qx - px) / len];
    };
    const faces = ring.map((_, i) => {
      const [nx, ny] = normal(i);
      return nx + ny > 1e-9;
    });
    let sides = "";
    const edges: string[] = [];
    ring.forEach(([px, py], i) => {
      if (!faces[i]) return;
      const [qx, qy] = ring[(i + 1) % count];
      const [nx, ny] = normal(i);
      sides += poly(
        [
          [px, py, z],
          [qx, qy, z],
          [qx, qy, z + h],
          [px, py, z + h],
        ],
        ny >= nx ? "iso-left" : "iso-right",
      );
      edges.push(
        outline([
          [px, py, z],
          [qx, qy, z],
        ]),
      );
    });
    ring.forEach(([px, py], i) => {
      const before = (i - 1 + count) % count;
      const [ax, ay] = normal(before);
      const [bx, by] = normal(i);
      const silhouette = faces[before] !== faces[i];
      const sharp =
        faces[before] && faces[i] && ax * bx + ay * by < Math.cos(Math.PI / 7);
      if (silhouette || sharp)
        edges.push(
          outline([
            [px, py, z],
            [px, py, z + h],
          ]),
        );
    });
    const top = ring.map(([x, y]): Point => [x, y, z + h]);
    edges.push(outline(top, true));
    return `<g ${group(accent)}>${sides}${poly(top, "iso-top")}<path class="iso-edge" d="${edges.join("")}"/>${detail}</g>`;
  }

  /** A solid box, its corners rounded in plan by `r`. */
  const slab = ({
    r = 0,
    accent,
    detail,
    ...box
  }: Box & Lit & { r?: number }) =>
    prism(rectangle(box.x, box.y, box.w, box.d, r), box.z ?? 0, box.h, {
      accent,
      detail,
    });

  /** An upright cylinder: a disk, a platter, a post, a database. Fit and sort it by its bounding box. */
  const cylinder = ({
    x,
    y,
    z = 0,
    radius,
    h,
    ...lit
  }: { x: number; y: number; z?: number; radius: number; h: number } & Lit) =>
    prism(
      Array.from({ length: 48 }, (_, k): [number, number] => {
        const a = (k / 48) * Math.PI * 2;
        return [x + radius * Math.cos(a), y + radius * Math.sin(a)];
      }),
      z,
      h,
      lit,
    );

  /**
   * A raised convex outline, such as a key. A concave one, such as an L-shaped
   * bracket, can't be drawn as one solid: split it into convex parts.
   */
  function extrude(
    points: [number, number][],
    z: number,
    h: number,
    lit: Lit = {},
  ) {
    const turns = points.map(([ax, ay], i) => {
      const [bx, by] = points[(i + 1) % points.length];
      const [cx, cy] = points[(i + 2) % points.length];
      return Math.sign((bx - ax) * (cy - by) - (by - ay) * (cx - bx));
    });
    if (turns.some((t) => t && t !== turns.find(Boolean)))
      throw new Error(
        "extrude needs a convex outline; split a concave one into convex parts",
      );
    return prism(points, z, h, lit);
  }

  /**
   * An enclosure with its lid off. Paint `back` (its floor and the inside of
   * its far walls), then what it holds, then `front` (its near walls and
   * rim). What it holds may stand taller than its walls.
   */
  function openBox({
    x,
    y,
    z = 0,
    w,
    d,
    h,
    wall,
    floor,
    accent,
  }: Box & Lit & { wall: number; floor: number }) {
    const [ix0, iy0, ix1, iy1] = [
      x + wall,
      y + wall,
      x + w - wall,
      y + d - wall,
    ];
    const [base, rim] = [z + floor, z + h];
    const back =
      `<g ${group(accent)}>` +
      poly(
        [
          [ix0, iy0, base],
          [ix1, iy0, base],
          [ix1, iy1, base],
          [ix0, iy1, base],
        ],
        "iso-left",
      ) +
      poly(
        [
          [ix0, iy0, base],
          [ix1, iy0, base],
          [ix1, iy0, rim],
          [ix0, iy0, rim],
        ],
        "iso-left",
      ) +
      poly(
        [
          [ix0, iy0, base],
          [ix0, iy1, base],
          [ix0, iy1, rim],
          [ix0, iy0, rim],
        ],
        "iso-right",
      ) +
      `<path class="iso-edge" d="${outline([
        [ix1, iy0, base],
        [ix0, iy0, base],
        [ix0, iy1, base],
      ])}${outline([
        [ix0, iy0, base],
        [ix0, iy0, rim],
      ])}"/></g>`;
    const top = (cx: number, cy: number): Point => [cx, cy, rim];
    const front =
      `<g ${group(accent)}>` +
      poly(
        [
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, rim],
          [x, y + d, rim],
        ],
        "iso-left",
      ) +
      poly(
        [
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, rim],
          [x + w, y, rim],
        ],
        "iso-right",
      ) +
      `<path class="iso-top" fill-rule="evenodd" d="${outline([top(x, y), top(x + w, y), top(x + w, y + d), top(x, y + d)], true)}${outline([top(ix0, iy0), top(ix1, iy0), top(ix1, iy1), top(ix0, iy1)], true)}"/>` +
      `<path class="iso-edge" d="${outline([top(x, y), top(x + w, y), top(x + w, y + d), top(x, y + d)], true)}${outline([top(ix0, iy0), top(ix1, iy0), top(ix1, iy1), top(ix0, iy1)], true)}${outline(
        [
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y, z],
        ],
      )}${outline([
        [x, y + d, z],
        [x, y + d, rim],
      ])}${outline([
        [x + w, y + d, z],
        [x + w, y + d, rim],
      ])}${outline([
        [x + w, y, z],
        [x + w, y, rim],
      ])}"/></g>`;
    return { back, front };
  }

  /**
   * Any flat polygon, in world points: detail on a face (`etch`, the
   * default), a small status light filled with its solid's accent
   * (`light`), or a face of its own. Give its corners counter-clockwise as
   * seen from outside the solid it lies on: a polygon turned away from the
   * eye draws nothing, as the face under it doesn't.
   */
  const face = (points: Point[], role: Role = "etch") =>
    !facesEye(points)
      ? ""
      : role === "etch"
        ? `<path class="iso-etch" d="${outline(points, true)}"/>`
        : role === "light"
          ? poly(points, "iso-light")
          : `<g>${poly(points, `iso-${role}`)}<path class="iso-edge" d="${outline(points, true)}"/></g>`;

  /** A flat rectangle on a top at height z: a chip, a cell, a key. */
  const quad = (
    x: number,
    y: number,
    w: number,
    d: number,
    z: number,
    role: Role = "etch",
  ) =>
    face(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      role,
    );

  /** A line between two screen points; project both ends with `iso` first. */
  const seg = ([ax, ay]: Screen, [bx, by]: Screen, cls = "iso-etch") =>
    `<path class="${cls}" d="M${ax} ${ay}L${bx} ${by}"/>`;

  /** The plane's two directions, rightward and downward as you read it. */
  const AXES: Record<Plane, [Point, Point]> = {
    top: [
      [1, 0, 0],
      [0, 1, 0],
    ],
    left: [
      [1, 0, 0],
      [0, 0, -1],
    ],
    right: [
      [0, -1, 0],
      [0, 0, -1],
    ],
  };

  /** A circle on a face: a fan, a port, a dial. `top` lies flat; `left` faces +y; `right` faces +x. */
  function ring(
    plane: Plane,
    [cx, cy, cz]: Point,
    radius: number,
    cls = "iso-etch",
  ) {
    const [u, v] = AXES[plane];
    const points = Array.from({ length: 40 }, (_, k): Point => {
      const a = (k / 40) * Math.PI * 2;
      const [cu, cv] = [Math.cos(a) * radius, Math.sin(a) * radius];
      return [
        cx + u[0] * cu + v[0] * cv,
        cy + u[1] * cu + v[1] * cv,
        cz + u[2] * cu + v[2] * cv,
      ];
    });
    return `<path class="${cls}" d="${outline(points, true)}"/>`;
  }

  /**
   * A transform that lays 2D content flat on a face at `point`, one of its
   * units one world unit: for text (its font size in world units) or a
   * small icon.
   */
  function onPlane(plane: Plane, point: Point) {
    const [u, v] = AXES[plane];
    const [ox, oy] = iso(...point);
    const [ux, uy] = project(...u);
    const [vx, vy] = project(...v);
    return `matrix(${[ux, uy, vx, vy].map((k) => r2(k * scale)).join(" ")} ${ox} ${oy})`;
  }

  return {
    iso,
    slab,
    cylinder,
    extrude,
    openBox,
    face,
    quad,
    seg,
    ring,
    onPlane,
  };
}
