import { shadows, type Lens, type Shape, type Solid } from "./solids";
import styles from "./shapes.module.css";

/**
 * Draws the 3D engine's shapes (solids.ts) in Aro's shading, for any
 * SVG that shows its solids. <Shapes> holds no state, so it renders on the
 * server as well as in a client drawing. A drawing that moves every frame
 * renders it once, then keeps it current with `reshade`, which changes the
 * elements in place instead of going through React.
 */

const ROLES = ["top", "left", "right", "under"] as const;

function shapeClass(shape: Shape) {
  const role = shape.tone < 0 ? styles.etch : styles[ROLES[shape.tone]];
  return `${styles[shape.material]} ${role}`;
}

/** Shapes from `draw()`: faces and marks, as paths. */
export function Shapes({ shapes }: { shapes: Shape[] }) {
  return (
    <g className={styles.shapes}>
      {shapes.map((shape, n) => (
        <path
          key={n}
          d={shape.d}
          className={shapeClass(shape)}
          data-part={shape.part || undefined}
        />
      ))}
    </g>
  );
}

/** A soft shadow's two outlines under `solids`, on the surface at height `z`: a core, and an edge grown by `grow`. */
export function softShadow(
  solids: Solid[],
  z: number,
  grow: number,
  camera: Lens,
): [string, string] {
  return [
    shadows(solids, z, 0, camera).join(""),
    shadows(solids, z, grow, camera).join(""),
  ];
}

export const SHADOW = styles.shadow;

export const GRID = styles.grid;

/** Sets an attribute only when it changes, so unchanged elements cost nothing. */
export function set(el: Element, name: string, value: string | null) {
  if (el.getAttribute(name) === value) return;
  if (value === null) el.removeAttribute(name);
  else el.setAttribute(name, value);
}

/** Brings a rendered <Shapes> group up to date with new shapes, reusing its elements. */
export function reshade(group: SVGGElement, shapes: Shape[]) {
  const els = group.children;
  while (els.length > shapes.length) group.lastChild!.remove();
  shapes.forEach((shape, n) => {
    let el = els[n];
    if (!el) {
      el = document.createElementNS("http://www.w3.org/2000/svg", "path");
      group.appendChild(el);
    }
    set(el, "d", shape.d);
    set(el, "class", shapeClass(shape));
    set(el, "data-part", shape.part ? "true" : null);
  });
}
