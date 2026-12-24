/**
 * Aro's 3D engine: convex solids in world units, drawn as flat SVG shapes
 * through a camera with parallel lines, the way a technical illustration is.
 * Every solid is a convex prism (a box, a cylinder, a rounded slab), with
 * any flat marks on its faces as lines. `draw` turns solids into shapes in
 * paint order, far to near, each face toned by how it faces the light;
 * shapes.tsx paints them in Aro's greys. `fit` and `shoot` frame a moving
 * drawing: the homepage's plane. Still drawings use the isometric skill's
 * kernel (.opencode/skills/isometric) instead.
 *
 * The contract: solids may touch but must not pass through each other, or
 * nothing can say which is in front. z is up.
 */

export type Vec = [number, number, number];

export const add = (a: Vec, b: Vec): Vec => [
  a[0] + b[0],
  a[1] + b[1],
  a[2] + b[2],
];
export const sub = (a: Vec, b: Vec): Vec => [
  a[0] - b[0],
  a[1] - b[1],
  a[2] - b[2],
];
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a: Vec) => scale(a, 1 / Math.hypot(...a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixVec = (a: Vec, b: Vec, k: number): Vec => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];
/** The shorter way round from one angle to another, mixed. */
export const mixAngle = (a: number, b: number, k: number) =>
  a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

/** What a surface is made of; shapes.module.css shades each, greys but for the three painted ones. */
export type Material =
  | "birch"
  | "walnut"
  | "oak"
  | "oakDark"
  | "steel"
  | "paper"
  | "orange"
  | "blue"
  | "yellow";

type Face = { points: Vec[]; normal: Vec };

/** A flat mark drawn on a solid's face, such as a drawer's outline: lines, and the way that face looks. */
type Marks = { lines: Vec[][]; normal: Vec };
export type Solid = {
  /** Its corners, for working out what's in front of what. */
  points: Vec[];
  faces: Face[];
  marks: Marks[];
  centre: Vec;
  material: Material;
  /** Fades with the drawing's `--parts` variable, as the homepage plane's parts do between tellings. */
  part?: boolean;
};

const X: Vec = [1, 0, 0];
const Y: Vec = [0, 1, 0];
const Z: Vec = [0, 0, 1];

/**
 * A convex outline in the plane of `u` and `v`, from `origin`, pushed `depth`
 * along `w`. Every solid in the scene is one of these.
 */
function prism(
  outline: [number, number][],
  [u, v, w]: [Vec, Vec, Vec],
  origin: Vec,
  depth: number,
  material: Material,
): Solid {
  const base = outline.map(([a, b]) =>
    add(origin, add(scale(u, a), scale(v, b))),
  );
  const top = base.map((p) => add(p, scale(w, depth)));
  const centre = scale(
    [...base, ...top].reduce((sum, p) => add(sum, p), [0, 0, 0] as Vec),
    1 / (base.length * 2),
  );
  const faces = [
    base.slice().reverse(),
    top,
    ...base.map((p, i) => {
      const n = (i + 1) % base.length;
      return [p, base[n], top[n], top[i]];
    }),
  ].map((points) => {
    let normal = unit(
      cross(sub(points[1], points[0]), sub(points[2], points[0])),
    );
    const middle = scale(
      points.reduce((sum, p) => add(sum, p), [0, 0, 0] as Vec),
      1 / points.length,
    );
    if (dot(normal, sub(middle, centre)) < 0) normal = scale(normal, -1);
    return { points, normal };
  });
  return { points: [...base, ...top], faces, marks: [], centre, material };
}

/** A rectangle's outline from (a0, b0) to (a1, b1) with its corners rounded to `r`, each in `steps` straight pieces. */
function roundedRect(
  a0: number,
  b0: number,
  a1: number,
  b1: number,
  r: number,
  steps = 4,
): [number, number][] {
  const corners: [number, number, number][] = [
    [a1 - r, b0 + r, -90],
    [a1 - r, b1 - r, 0],
    [a0 + r, b1 - r, 90],
    [a0 + r, b0 + r, 180],
  ];
  return corners.flatMap(([ca, cb, from]) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const a = ((from + (90 * k) / steps) * Math.PI) / 180;
      return [ca + r * Math.cos(a), cb + r * Math.sin(a)] as [number, number];
    }),
  );
}

/** A slab with its corners rounded in plan, such as a laptop's case: x0–x1 by y0–y1, from z0 to z1. */
export function slab(
  [x0, y0, z0]: Vec,
  [x1, y1, z1]: Vec,
  r: number,
  material: Material,
): Solid {
  return prism(
    roundedRect(x0, y0, x1, y1, r),
    [X, Y, Z],
    [0, 0, z0],
    z1 - z0,
    material,
  );
}

/** A panel standing upright with its corners rounded, such as a laptop's lid: x0–x1 by z0–z1, from y0 to y1. */
export function panel(
  [x0, y0, z0]: Vec,
  [x1, y1, z1]: Vec,
  r: number,
  material: Material,
): Solid {
  return prism(
    roundedRect(x0, z0, x1, z1, r),
    [X, Z, Y],
    [0, y0, 0],
    y1 - y0,
    material,
  );
}

/** A box between two corners. */
export function box(from: Vec, to: Vec, material: Material): Solid {
  const [x0, y0, z0] = from;
  const [x1, y1, z1] = to;
  return prism(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    [X, Y, Z],
    [0, 0, z0],
    z1 - z0,
    material,
  );
}

/** A cylinder along an axis, from the centre of one end, `sides` sided. */
export function cylinder(
  start: Vec,
  axis: "x" | "y" | "z",
  radius: number,
  length: number,
  material: Material,
  sides = 12,
): Solid {
  const basis: [Vec, Vec, Vec] =
    axis === "x" ? [Y, Z, X] : axis === "y" ? [Z, X, Y] : [X, Y, Z];
  const ring = Array.from({ length: sides }, (_, k) => {
    const a = ((k + 0.5) / sides) * Math.PI * 2;
    return [radius * Math.cos(a), radius * Math.sin(a)] as [number, number];
  });
  return prism(ring, basis, start, length, material);
}

/** A convex outline in the x–z plane, pushed from y0 to y1: for side shapes, such as a fuselage. */
export function side(
  outline: [number, number][],
  y0: number,
  y1: number,
  material: Material,
) {
  return prism(outline, [X, Z, Y], [0, y0, 0], y1 - y0, material);
}

/** A convex outline in the x–y plane, pushed from z0 to z1: for flat shapes, such as a wing. */
export function plan(
  outline: [number, number][],
  z0: number,
  z1: number,
  material: Material,
) {
  return prism(outline, [X, Y, Z], [0, 0, z0], z1 - z0, material);
}

/** A copy of a solid moved by `map` (points) and turned by `turn` (directions). */
export function moved(
  solid: Solid,
  map: (p: Vec) => Vec,
  turn: (v: Vec) => Vec,
): Solid {
  return {
    material: solid.material,
    points: solid.points.map(map),
    centre: map(solid.centre),
    faces: solid.faces.map((f) => ({
      points: f.points.map(map),
      normal: turn(f.normal),
    })),
    marks: solid.marks.map((m) => ({
      lines: m.lines.map((l) => l.map(map)),
      normal: turn(m.normal),
    })),
    part: solid.part,
  };
}

/**
 * A way of sitting: where a point is, which way it heads (radians about z,
 * 0 is +x), its pitch (nose up) and its roll (about its own length).
 */
export type Pose = { at: Vec; heading: number; pitch: number; roll: number };

/** A pose's forward, left and up directions. */
function axes({ heading, pitch, roll }: Pose) {
  const ahead: Vec = [
    Math.cos(heading) * Math.cos(pitch),
    Math.sin(heading) * Math.cos(pitch),
    Math.sin(pitch),
  ];
  const right0 = unit(cross(ahead, Z));
  const up0 = cross(right0, ahead);
  const right = add(scale(right0, Math.cos(roll)), scale(up0, Math.sin(roll)));
  const up = sub(scale(up0, Math.cos(roll)), scale(right0, Math.sin(roll)));
  return { ahead, left: scale(right, -1), up };
}

/** Solids given about `pivot`, set down so the pivot sits at the pose, turned by it; `spin` turns them first about their own x axis. */
export function posed(
  solids: Solid[],
  pivot: Vec,
  pose: Pose,
  spin = 0,
): Solid[] {
  const { ahead, left, up } = axes(pose);
  const [c, s] = [Math.cos(spin), Math.sin(spin)];
  const turn = ([x, y, z]: Vec): Vec => {
    const [y1, z1] = [y * c - z * s, y * s + z * c];
    return add(add(scale(ahead, x), scale(left, y1)), scale(up, z1));
  };
  return solids.map((solid) =>
    moved(solid, (p) => add(pose.at, turn(sub(p, pivot))), turn),
  );
}

/** Where a point given in a pose's own axes is in the world, as a pose: what `posed` needs to set a part there, about that point. */
export function carry(plane: Pose, pivot: Vec): Pose {
  const { ahead, left, up } = axes(plane);
  const at = add(
    plane.at,
    add(
      add(scale(ahead, pivot[0]), scale(left, pivot[1])),
      scale(up, pivot[2]),
    ),
  );
  return { ...plane, at };
}

/** Where light comes from: above, front left, about 54° up. */
const LIGHT = unit([-0.4, -0.6, 1]);

/** A camera looking from `bearing` (radians about z, where the eye is) and `height` (radians above level). */
export function lens(bearing: number, height: number) {
  const toEye: Vec = [
    Math.cos(height) * Math.cos(bearing),
    Math.cos(height) * Math.sin(bearing),
    Math.sin(height),
  ];
  const ahead = scale(toEye, -1);
  const right = unit(cross(ahead, Z));
  const up = cross(right, ahead);
  /** A world point in flat units, before any zoom or pan; and its depth (larger is further). */
  const project = (p: Vec): [number, number, number] => [
    dot(p, right),
    -dot(p, up),
    dot(p, ahead),
  ];
  /** The world point at depth 0 that `project` puts at (x, y). */
  const unproject = (x: number, y: number): Vec =>
    add(scale(right, x), scale(up, -y));
  return { toEye, ahead, project, unproject };
}
export type Lens = ReturnType<typeof lens>;

/** One shape to draw: its outline, its material, and its tone (0 lit to 3 shaded); or a mark's lines (tone -1). */
export type Shape = {
  d: string;
  material: Material;
  /** 0 lit to 3 shaded for a face; -1 for a mark's lines. */
  tone: number;
  part?: boolean;
};

const path = (points: Vec[], close: boolean, { project }: Lens) =>
  "M" +
  points
    .map((p) => {
      const [x, y] = project(p);
      return `${x.toFixed(3)} ${y.toFixed(3)}`;
    })
    .join("L") +
  (close ? "Z" : "");

/** A line through world points, as SVG path data seen through `camera`: for strokes drawn over the solids. */
export const trace = (points: Vec[], camera: Lens) =>
  path(points, false, camera);

/**
 * Where two convex outlines overlap on screen, as a point inside both, or
 * null if they only touch. Both must wind as `hull` returns them.
 */
function overlap(a: [number, number][], b: [number, number][]) {
  let poly = a;
  for (let i = 0; i < b.length && poly.length; i++) {
    const [p, q] = [b[i], b[(i + 1) % b.length]];
    const side = (v: [number, number]) =>
      (q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0]);
    const next: [number, number][] = [];
    poly.forEach((v, k) => {
      const w = poly[(k + 1) % poly.length];
      const [sv, sw] = [side(v), side(w)];
      if (sv >= 0) next.push(v);
      if (sv >= 0 !== sw >= 0) {
        const t = sv / (sv - sw);
        next.push([v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]);
      }
    });
    poly = next;
  }
  let area = 0;
  for (let k = 0; k < poly.length; k++) {
    const [v, w] = [poly[k], poly[(k + 1) % poly.length]];
    area += v[0] * w[1] - w[0] * v[1];
  }
  if (area < 1e-6) return null;
  const n = poly.length;
  return [
    poly.reduce((sum, v) => sum + v[0], 0) / n,
    poly.reduce((sum, v) => sum + v[1], 0) / n,
  ] as [number, number];
}

/** How deep a ray from `from` along `ahead` enters a convex solid, or Infinity if it misses. */
function entry(solid: Solid, from: Vec, ahead: Vec) {
  let [enter, leave] = [-Infinity, Infinity];
  for (const { points, normal } of solid.faces) {
    const along = dot(normal, ahead);
    const room = dot(normal, sub(points[0], from));
    if (Math.abs(along) < 1e-9) {
      if (room < 0) return Infinity;
    } else if (along < 0) enter = Math.max(enter, room / along);
    else leave = Math.min(leave, room / along);
  }
  return enter <= leave ? enter : Infinity;
}

/**
 * Whether `a` must be painted before `b` (-1), after (1), or either (0, when
 * they don't overlap on screen). It follows the view ray through a point both
 * outlines cover: the solid it enters first is in front. For convex solids
 * that don't pass through each other that holds at every shared point, so the
 * answer can't change from one frame to the next unless the scene does.
 */
function order(
  a: Solid,
  b: Solid,
  outlines: [[number, number][], [number, number][]],
  camera: Lens,
): -1 | 0 | 1 {
  const at = overlap(...outlines);
  if (!at) return 0;
  const from = camera.unproject(...at);
  const [ea, eb] = [entry(a, from, camera.ahead), entry(b, from, camera.ahead)];
  if (ea === eb) return 0;
  return ea > eb ? -1 : 1;
}

/**
 * Solids as shapes: each solid's faces that look toward the viewer, then the
 * marks on them, painted so nearer solids cover further ones. Solids whose
 * outlines overlap on screen are ordered by `order`; the rest furthest first.
 */
export function draw(solids: Solid[], camera: Lens): Shape[] {
  const n = solids.length;
  const flat = solids.map((s) => s.points.map(camera.project));
  const depth = flat.map(
    (ps) => ps.reduce((sum, p) => sum + p[2], 0) / ps.length,
  );
  const outline = flat.map((ps) => hull(ps.map(([x, y]) => [x, y])));
  const box = flat.map((ps) => {
    const xs = ps.map((p) => p[0]);
    const ys = ps.map((p) => p[1]);
    return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  });
  const after: number[][] = solids.map(() => []);
  const waiting = Array.from({ length: n }, () => 0);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const [a, b] = [box[i], box[j]];
      if (a[1] < b[0] || b[1] < a[0] || a[3] < b[2] || b[3] < a[2]) continue;
      const o = order(solids[i], solids[j], [outline[i], outline[j]], camera);
      if (!o) continue;
      const [first, second] = o === -1 ? [i, j] : [j, i];
      after[first].push(second);
      waiting[second]++;
    }
  const left = new Set(solids.map((_, i) => i));
  const sequence: number[] = [];
  while (left.size) {
    let pick = -1;
    for (const i of left)
      if (waiting[i] === 0 && (pick < 0 || depth[i] > depth[pick])) pick = i;
    if (pick < 0)
      for (const i of left) if (pick < 0 || depth[i] > depth[pick]) pick = i;
    left.delete(pick);
    sequence.push(pick);
    for (const j of after[pick]) waiting[j]--;
  }
  return sequence.flatMap((i) => {
    const solid = solids[i];
    return [
      ...solid.faces
        .filter((f) => dot(f.normal, camera.toEye) > 1e-6)
        .map((f) => {
          const light = dot(f.normal, LIGHT);
          const tone = light > 0.7 ? 0 : light > 0.3 ? 1 : light > -0.1 ? 2 : 3;
          return {
            d: path(f.points, true, camera),
            material: solid.material,
            tone,
            part: solid.part,
          };
        }),
      ...solid.marks
        .filter((m) => dot(m.normal, camera.toEye) > 1e-6)
        .map((m) => ({
          d: m.lines.map((l) => path(l, false, camera)).join(""),
          material: solid.material,
          tone: -1,
          part: solid.part,
        })),
    ];
  });
}

/**
 * The shadow `solids` cast along `LIGHT` onto the surface at height `z`, as
 * outlines. With `soft` 0 it's the dark middle, gone once a solid is lifted
 * about half a unit; otherwise the soft edge round it, grown by `soft` per
 * unit of the solids' height above the surface.
 */
export function shadows(solids: Solid[], z: number, camera: Lens, soft = 0) {
  const key = `${z} ${soft}`;
  return solids.map((solid) => {
    let outlines = laid.get(solid);
    if (!outlines) laid.set(solid, (outlines = new Map()));
    let outline = outlines.get(key);
    if (!outline) {
      const heights = solid.points.map((p) => Math.max(0, p[2] - z));
      const cast = hull(
        solid.points.map(
          ([x, y], i) =>
            [
              x - (LIGHT[0] / LIGHT[2]) * heights[i],
              y - (LIGHT[1] / LIGHT[2]) * heights[i],
            ] as [number, number],
        ),
      );
      outline = (
        soft
          ? rounded(cast, soft * Math.max(...heights))
          : shrunk(cast, Math.max(0, 1 - 1.8 * Math.min(...heights)))
      ).map(([x, y]) => [x, y, z] as Vec);
      outlines.set(key, outline);
    }
    return path(outline, true, camera);
  });
}

const laid = new WeakMap<Solid, Map<string, Vec[]>>();

function rounded(ground: [number, number][], by: number) {
  if (by === 0) return ground;
  const n = ground.length;
  const out: [number, number][] = [];
  ground.forEach((p, i) => {
    const before = ground[(i + n - 1) % n];
    const after = ground[(i + 1) % n];
    const from = Math.atan2(-(p[0] - before[0]), p[1] - before[1]);
    let to = Math.atan2(-(after[0] - p[0]), after[1] - p[1]);
    while (to < from) to += 2 * Math.PI;
    const steps = Math.max(1, Math.ceil((to - from) / (Math.PI / 4)));
    for (let k = 0; k <= steps; k++) {
      const a = from + ((to - from) * k) / steps;
      out.push([p[0] + Math.cos(a) * by, p[1] + Math.sin(a) * by]);
    }
  });
  return out;
}

function shrunk(ground: [number, number][], scale: number) {
  if (scale === 1) return ground;
  const [cx, cy] = ground
    .reduce(([x, y], p) => [x + p[0], y + p[1]], [0, 0])
    .map((v) => v / ground.length);
  return ground.map(
    ([x, y]) =>
      [cx + (x - cx) * scale, cy + (y - cy) * scale] as [number, number],
  );
}

/** The convex hull of some points (monotone chain). */
function hull(points: [number, number][]) {
  const ps = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const p of ps) {
    while (
      lower.length >= 2 &&
      turn(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper: [number, number][] = [];
  for (const p of ps.slice().reverse()) {
    while (
      upper.length >= 2 &&
      turn(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Grid lines on the floor at height `z`, `reach` units round `middle`, every `every`. */
export function grid(
  reach: number,
  camera: Lens,
  z = 0,
  every = 4,
  [mx, my]: [number, number] = [0, 0],
) {
  const steps = Math.ceil(reach / every);
  return Array.from(
    { length: steps * 2 + 1 },
    (_, n) => (n - steps) * every,
  ).flatMap((g) => [
    path(
      [
        [mx + g, my - reach, z],
        [mx + g, my + reach, z],
      ],
      false,
      camera,
    ),
    path(
      [
        [mx - reach, my + g, z],
        [mx + reach, my + g, z],
      ],
      false,
      camera,
    ),
  ]);
}

/**
 * A shot, in time: what the camera looks at, how far in (1 is the drawing's
 * wide shot), and from which bearing and height (degrees). The camera moves
 * between shots smoothly, so a shot repeated is a hold.
 */
export type Shot = [
  t: number,
  look: Vec,
  zoom: number,
  bearing: number,
  height: number,
];

const DEGREES = Math.PI / 180;
const ease = (x: number) =>
  (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, x)))) / 2;

/** The zoom at which `solids`, seen from a bearing and height (degrees), fill a `width` by `height` frame, less `pad`. */
export function fit(
  solids: Solid[],
  bearing: number,
  rise: number,
  width: number,
  height: number,
  pad = 40,
) {
  const camera = lens(bearing * DEGREES, rise * DEGREES);
  const flat = solids.flatMap((s) => s.points.map(camera.project));
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  return Math.min(
    (width - pad) / (Math.max(...xs) - Math.min(...xs)),
    (height - pad) / (Math.max(...ys) - Math.min(...ys)),
  );
}

/**
 * The camera at `t` among `shots`: its lens, and the SVG transform that puts
 * the look point in the middle of a `width` by `height` frame at `wide` times
 * each shot's zoom. `drift` degrees of slow sway on top keep it from ever
 * quite sitting still; it runs twice a `loop`.
 */
export function shoot(
  shots: Shot[],
  t: number,
  frame: {
    width: number;
    height: number;
    wide: number;
    loop: number;
    drift?: number;
  },
) {
  let i = shots.findIndex((shot) => shot[0] > t) - 1;
  if (i < 0) i = t <= shots[0][0] ? 0 : shots.length - 2;
  const [a, b] = [shots[i], shots[i + 1]];
  const k = ease((t - a[0]) / (b[0] - a[0]));
  const drift = (frame.drift ?? 3) * Math.sin((t / frame.loop) * Math.PI * 4);
  const camera = lens(
    (mix(a[3], b[3], k) + drift) * DEGREES,
    mix(a[4], b[4], k) * DEGREES,
  );
  const zoom = frame.wide * mix(a[2], b[2], k);
  const [x, y] = camera.project(mixVec(a[1], b[1], k));
  return {
    camera,
    transform: `matrix(${zoom} 0 0 ${zoom} ${frame.width / 2 - zoom * x} ${frame.height / 2 - zoom * y})`,
  };
}
