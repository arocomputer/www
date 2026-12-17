// The homepage workshop (components/workshop.ts): painting can only order
// whole solids, so two that pass through each other have no right order and
// flicker as the camera turns. Each must touch the next, never sink into it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cross, dot, posed, sub } from "../components/solids.ts";
import { assembled, BENCH, CLUTTER, PARTS } from "../components/workshop.ts";

/** Whether two convex solids share any volume, beyond touching. */
function through(a, b) {
  const edges = (s) =>
    s.faces.flatMap((f) =>
      f.points.map((p, i) => sub(f.points[(i + 1) % f.points.length], p)),
    );
  const axes = [
    ...a.faces.map((f) => f.normal),
    ...b.faces.map((f) => f.normal),
    ...edges(a).flatMap((e) => edges(b).map((g) => cross(e, g))),
  ];
  return axes.every((axis) => {
    const length = Math.hypot(...axis);
    if (length < 1e-9) return true;
    const span = (s) => s.points.map((p) => dot(p, axis) / length);
    const [pa, pb] = [span(a), span(b)];
    return (
      Math.min(Math.max(...pa), Math.max(...pb)) -
        Math.max(Math.min(...pa), Math.min(...pb)) >
      1e-4
    );
  });
}

function clashes(groups) {
  const solids = groups.flatMap(([name, list]) =>
    list.map((solid, i) => [`${name}.${i}`, solid]),
  );
  const found = [];
  for (let i = 0; i < solids.length; i++)
    for (let j = i + 1; j < solids.length; j++)
      if (through(solids[i][1], solids[j][1]))
        found.push(`${solids[i][0]} | ${solids[j][0]}`);
  return found;
}

test("nothing on the bench passes through anything else", () => {
  const lying = PARTS.map((p) => [p.name, posed(p.solids, p.pivot, p.lying)]);
  assert.deepEqual(clashes([["clutter", CLUTTER], ...lying]), []);
});

test("the finished plane's parts only touch", () => {
  const plane = { at: [0, 0, 5], heading: 0, pitch: 0, roll: 0 };
  assert.deepEqual(clashes([["plane", assembled(plane)]]), []);
});

test("the bench's own pieces only touch", () => {
  assert.deepEqual(clashes([["bench", BENCH]]), []);
});
