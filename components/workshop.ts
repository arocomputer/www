/**
 * Aro's workshop, as geometry: a wooden toy plane in its parts, the
 * workbench it's built on, and what's lying about on the bench. Everything is
 * convex solids (boxes, prisms, cylinders) in world units: the bench top is
 * z = 0, x runs along the bench, y into it (its front, with the drawers, is
 * at -y), z up. app/(home)/components/plane.tsx builds the plane on the
 * bench (not currently shown on the homepage) and the manifesto shows it
 * finished (app/manifesto/views.tsx); this file only says what things are and where
 * they sit; solids.ts draws them.
 */

import {
  add,
  box,
  carry,
  cylinder,
  plan,
  posed,
  side,
  type Pose,
  type Solid,
  type Vec,
} from "./solids.ts";

/** Where a pose would leave a set of solids' lowest point; to sit them on the bench, lift by its negative. */
function lowest(solids: Solid[], pivot: Vec, pose: Pose) {
  return Math.min(
    ...posed(solids, pivot, pose).flatMap((s) =>
      s.faces.flatMap((f) => f.points.map((p) => p[2])),
    ),
  );
}

/** A pose on the bench top: at (x, y), turned, resting on whatever's lowest. */
function resting(
  solids: Solid[],
  pivot: Vec,
  x: number,
  y: number,
  heading: number,
  pitch = 0,
  roll = 0,
): Pose {
  const pose = { at: [x, y, 0] as Vec, heading, pitch, roll };
  return { ...pose, at: [x, y, -lowest(solids, pivot, pose)] };
}

const DEG = Math.PI / 180;

/** Where the fuselage's top is: what it rests on while built upside down. */
export const ROOF = 3.05;

/**
 * One part of the plane: its solids in the plane's units, the point it turns
 * about, and where it lies on the bench before it's fitted.
 */
export type Part = { name: string; solids: Solid[]; pivot: Vec; lying: Pose };

function part(
  name: string,
  solids: Solid[],
  pivot: Vec,
  lie: [x: number, y: number, heading: number, pitch?: number, roll?: number],
): Part {
  const [x, y, heading, pitch = 0, roll = 0] = lie;
  return {
    name,
    solids,
    pivot,
    lying: resting(solids, pivot, x, y, heading * DEG, pitch * DEG, roll * DEG),
  };
}

/**
 * A flying surface's plan between `back` and `front` (x), one piece of it
 * from y0 to y1: the middle piece a plain rectangle, a tip piece the same
 * with its outer corners cut by `cut`, so the edges run straight across
 * every seam.
 */
const planform =
  (back: number, front: number, cut: number) =>
  (y0: number, y1: number, tip: boolean): [number, number][] => {
    const [lo, hi] = [Math.min(y0, y1), Math.max(y0, y1)];
    if (!tip)
      return [
        [back, lo],
        [front, lo],
        [front, hi],
        [back, hi],
      ];
    return y1 > y0
      ? [
          [back, lo],
          [front, lo],
          [front, hi - cut],
          [front - cut, hi],
          [back + cut, hi],
          [back, hi - cut],
        ]
      : [
          [back, lo + cut],
          [back + cut, lo],
          [front - cut, lo],
          [front, lo + cut],
          [front, hi],
          [back, hi],
        ];
  };

const wingOutline = planform(-0.6, 1.8, 0.4);
const tailOutline = planform(-5.7, -4.3, 0.3);

/** A screw head on the wing's underside, at (x, y); it waits on the tin's lid, 0.9 up. */
const screw = (n: number, x: number, y: number, lie: [number, number]) => {
  const p = part(
    `screw${n}`,
    [cylinder([x, y, 1.27], "z", 0.15, 0.08, "steel", 8)],
    [x, y, 1.31],
    [lie[0], lie[1], n * 40, 0, 0],
  );
  return { ...p, lying: { ...p.lying, at: add(p.lying.at, [0, 0, 0.9]) } };
};

/** The plane's parts, in the order they go on. */
export const PARTS: Part[] = [
  part(
    "fuselage",
    [
      side(
        [
          [3.4, 1.65],
          [3.4, ROOF],
          [-5.5, ROOF],
          [-5.5, 2.45],
        ],
        -0.72,
        0.72,
        "birch",
      ),
      box([3.4, -0.84, 1.55], [4.1, 0.84, ROOF], "walnut"),
    ],
    [-0.8, 0, 2.35],
    [3.5, 4.6, 172, 0, 90],
  ),
  part(
    "wing",
    [
      plan(wingOutline(0.72, 5.5, true), 1.35, 1.65, "birch"),
      plan(wingOutline(-0.72, 0.72, false), 1.35, 1.65, "birch"),
      plan(wingOutline(-0.72, -5.5, true), 1.35, 1.65, "birch"),
    ],
    [0.6, 0, 1.5],
    [3.2, -4.6, 92],
  ),
  part(
    "undercarriage",
    [
      box([0.9, 0.8, 0.64], [1.1, 1.0, 1.35], "walnut"),
      box([0.9, -1.0, 0.64], [1.1, -0.8, 1.35], "walnut"),
      cylinder([1.0, -1.32, 0.55], "y", 0.09, 2.64, "steel", 8),
    ],
    [1.0, 0, 0.9],
    [9.4, -2.9, 75],
  ),
  part(
    "wheel left",
    [
      cylinder([1.0, 1.32, 0.55], "y", 0.55, 0.34, "walnut", 14),
      cylinder([1.0, 1.66, 0.55], "y", 0.2, 0.06, "blue", 10),
    ],
    [1.0, 1.5, 0.55],
    [9.8, 1.2, 20, 0, 90],
  ),
  part(
    "wheel right",
    [
      cylinder([1.0, -1.66, 0.55], "y", 0.55, 0.34, "walnut", 14),
      cylinder([1.0, -1.72, 0.55], "y", 0.2, 0.06, "blue", 10),
    ],
    [1.0, -1.5, 0.55],
    [8.4, 5.4, -30, 0, 90],
  ),
  part(
    "tail wheel",
    [
      box([-5.0, -0.07, 0.6], [-4.8, 0.07, 2.38], "walnut"),
      cylinder([-4.9, -0.1, 0.3], "y", 0.3, 0.2, "walnut", 10),
    ],
    [-4.9, 0, 1.3],
    [-9.4, -4.6, 15, 0, 90],
  ),
  screw(1, 0.6, 1.8, [11.8, 3.2]),
  screw(2, 0.6, -1.8, [12.5, 3.8]),
  screw(3, 0.6, 3.9, [12.1, 4.1]),
  screw(4, 0.6, -3.9, [12.6, 3.1]),
  part(
    "tailplane",
    [
      plan(tailOutline(0.72, 2.3, true), ROOF, ROOF + 0.2, "birch"),
      plan(tailOutline(-0.72, 0.72, false), ROOF, ROOF + 0.2, "birch"),
      plan(tailOutline(-0.72, -2.3, true), ROOF, ROOF + 0.2, "birch"),
    ],
    [-5.0, 0, ROOF + 0.1],
    [-9.0, 2.2, 80],
  ),
  part(
    "fin",
    [
      side(
        [
          [-5.6, ROOF + 0.2],
          [-4.3, ROOF + 0.2],
          [-5.0, 4.75],
          [-5.6, 4.75],
        ],
        -0.11,
        0.11,
        "birch",
      ),
    ],
    [-5.0, 0, 4.0],
    [-5.4, -6.9, -12, 0, 90],
  ),
  part(
    "pilot",
    [
      cylinder([-0.5, 0, ROOF], "z", 0.42, 0.5, "birch", 12),
      cylinder([-0.5, 0, ROOF + 0.5], "z", 0.44, 0.16, "orange", 12),
    ],
    [-0.5, 0, ROOF + 0.3],
    [11.6, -5.8, 0],
  ),
  part(
    "propeller",
    [
      cylinder([4.1, 0, 2.35], "x", 0.28, 0.2, "walnut", 10),
      box([4.3, -0.22, 0.62], [4.44, 0.22, 4.08], "orange"),
    ],
    [4.37, 0, 2.35],
    [7.6, -6.9, 90, 0, 90],
  ),
];

/** The finished plane's solids, sitting at `plane`. */
export function assembled(plane: Pose): Solid[] {
  return PARTS.flatMap((part) =>
    posed(part.solids, part.pivot, carry(plane, part.pivot)),
  );
}

/** The parts fitted while the plane lies upside down; the rest go on once it's flipped. */
export const UPSIDE_DOWN = 10;

/** The floor the bench stands on, and the grid's height. */
export const FLOOR = -11;
const TOP = -1.6;

function marked(solid: Solid, normal: Vec, lines: Vec[][]): Solid {
  return { ...solid, marks: [...solid.marks, { lines, normal }] };
}

const loop = (points: Vec[]) => [...points, points[0]];

/** A rectangle on a face that faces -y (the bench front), at depth y. */
const frontRect = (x0: number, x1: number, z0: number, z1: number, y: number) =>
  loop([
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ]);

const ringOnTop = (x: number, y: number, r: number) =>
  loop(
    Array.from(
      { length: 20 },
      (_, k) =>
        [
          x + r * Math.cos((k / 20) * Math.PI * 2),
          y + r * Math.sin((k / 20) * Math.PI * 2),
          0,
        ] as Vec,
    ),
  );

/** Things at a place on the bench, turned to a heading (degrees), given about their own origin. */
function lying(solids: Solid[], x: number, y: number, heading: number) {
  return posed(solids, [0, 0, 0], {
    at: [x, y, 0],
    heading: heading * DEG,
    pitch: 0,
    roll: 0,
  });
}

/**
 * The bench's body, back to front, so drawing it in this order is right: the
 * back legs, the shelf with offcuts on it, the front legs, the drawers, and
 * the top over all of it.
 */
export const BENCH: Solid[] = [
  box([-14.6, 6.0, FLOOR], [-13.4, 7.2, TOP], "oakDark"),
  box([-13.4, -6.4, -9.6], [3.0, 6.6, -9.0], "oakDark"),
  box([-12.5, -3.4, -9.0], [-1.5, -1.4, -8.6], "oak"),
  box([-11.0, -0.8, -9.0], [-3.0, 1.4, -8.6], "oak"),
  box([-10.2, -2.6, -8.6], [-4.4, -0.6, -8.2], "oak"),
  box([-14.6, -7.2, FLOOR], [-13.4, -6.0, TOP], "oakDark"),
  marked(
    box([3.0, -7.4, FLOOR], [14.4, 7.4, TOP], "oakDark"),
    [0, -1, 0],
    [
      frontRect(9.1, 13.8, -4.6, -2.2, -7.4),
      frontRect(3.6, 8.9, -7.7, -5.1, -7.4),
      frontRect(9.1, 13.8, -7.7, -5.1, -7.4),
      frontRect(3.6, 13.8, -10.6, -8.2, -7.4),
    ],
  ),
  // The top-left drawer, left a little open.
  box([3.6, -8.7, -4.6], [8.9, -7.4, -2.2], "oakDark"),
  box([5.7, -9.0, -3.6], [6.8, -8.7, -3.2], "walnut"),
  box([10.9, -7.7, -3.6], [12.0, -7.4, -3.2], "walnut"),
  box([5.7, -7.7, -6.6], [6.8, -7.4, -6.2], "walnut"),
  box([10.9, -7.7, -6.6], [12.0, -7.4, -6.2], "walnut"),
  box([8.2, -7.7, -9.6], [9.3, -7.4, -9.2], "walnut"),
  marked(
    box([-15, -8, TOP], [15, 8, 0], "oak"),
    [0, 0, 1],
    [
      [
        [-15, -4, 0],
        [15, -4, 0],
      ],
      [
        [-15, 0, 0],
        [15, 0, 0],
      ],
      [
        [-15, 4, 0],
        [15, 4, 0],
      ],
      // A ring left by a mug.
      ringOnTop(8.2, 6.1, 0.9),
      // Pencil marks where something was measured.
      [
        [-9.6, -7.2, 0],
        [-9.6, -6.4, 0],
      ],
      [
        [-8.4, -7.2, 0],
        [-8.4, -6.6, 0],
      ],
    ],
  ),
];

/** The clutter on the bench top: tools, a tin of screws, offcuts. */
export const CLUTTER: Solid[] = [
  // A vise on the front left corner, hanging over the edge.
  box([-14.4, -7.7, 0], [-11.6, -6.3, 1.8], "steel"),
  box([-14.4, -9.5, 0.3], [-11.6, -8.5, 1.8], "steel"),
  cylinder([-13, -10.5, 1.0], "y", 0.18, 1.0, "steel", 8),
  cylinder([-13, -8.5, 1.0], "y", 0.18, 0.8, "steel", 8),
  cylinder([-14.6, -10.6, 1.0], "x", 0.1, 3.2, "steel", 8),
  // A wrench.
  ...lying(
    [
      box([-2.4, -0.27, 0], [2.3, 0.27, 0.2], "steel"),
      box([2.3, -0.68, 0], [2.6, 0.68, 0.2], "steel"),
      box([2.6, 0.24, 0], [3.4, 0.68, 0.2], "steel"),
      box([2.6, -0.68, 0], [3.4, -0.24, 0.2], "steel"),
      box([-3.1, -0.55, 0], [-2.4, 0.55, 0.2], "steel"),
    ],
    -10.6,
    -3.4,
    24,
  ),
  // A screwdriver.
  ...lying(
    [
      cylinder([-2.2, 0, 0.36], "x", 0.36, 2.2, "blue", 10),
      cylinder([0, 0, 0.36], "x", 0.2, 0.3, "steel", 8),
      cylinder([0.3, 0, 0.36], "x", 0.08, 2.8, "steel", 6),
    ],
    -11.2,
    4.6,
    -14,
  ),
  // Sandpaper.
  ...lying([box([-1.6, -1.2, 0], [1.6, 1.2, 0.05], "paper")], -12.6, -0.6, 9),
  // A pencil.
  ...lying(
    [
      cylinder([-2.4, 0, 0.2], "x", 0.2, 4.4, "yellow", 6),
      cylinder([2.0, 0, 0.2], "x", 0.12, 0.5, "birch", 6),
    ],
    -2.4,
    6.8,
    4,
  ),
  // A try square.
  ...lying(
    [
      box([0, 0, 0], [0.5, 2.4, 0.35], "walnut"),
      box([0.5, 0.1, 0], [4.4, 0.5, 0.08], "steel"),
    ],
    9.4,
    -7.0,
    0,
  ),
  // The tin the screws come from.
  marked(
    cylinder([12.2, 3.6, 0], "z", 1.25, 0.9, "yellow", 16),
    [0, 0, 1],
    [
      loop(
        Array.from({ length: 16 }, (_, k) => {
          const a = ((k + 0.5) / 16) * Math.PI * 2;
          return [
            12.2 + 1.05 * Math.cos(a),
            3.6 + 1.05 * Math.sin(a),
            0.9,
          ] as Vec;
        }),
      ),
    ],
  ),
  // An offcut.
  ...lying([box([-1.3, -0.8, 0], [1.3, 0.8, 1.1], "birch")], 12.8, -3.0, 14),
];
