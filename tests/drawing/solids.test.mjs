// The 3D engine (components/solids.ts): what a broken drawing gets wrong
// without any error: paint order, and hidden faces.
import assert from "node:assert/strict";
import { test } from "node:test";
import { box, draw, lens } from "../../components/solids.ts";

const DEG = Math.PI / 180;
const cameras = [-150, -110, -60, -20, 30, 80, 135, 170].flatMap((bearing) =>
  [12, 35, 70].map((height) => lens(bearing * DEG, height * DEG)),
);

test("a box resting on another is painted after it, from above", () => {
  const lower = box([0, 0, 0], [4, 4, 1], "steel");
  const upper = box([1, 1, 1], [3, 3, 2], "orange");
  for (const camera of cameras) {
    const shapes = draw([upper, lower], camera);
    const last = (m) => shapes.findLastIndex((s) => s.material === m);
    const first = (m) => shapes.findIndex((s) => s.material === m);
    assert.ok(last("steel") < first("orange"));
  }
});

test("of two boxes side by side, the nearer is painted last", () => {
  const left = box([0, 0, 0], [2, 2, 2], "steel");
  const right = box([2, 0, 0], [4, 2, 2], "orange");
  for (const camera of cameras) {
    const shapes = draw([left, right], camera);
    const near = camera.toEye[0] > 0 ? "orange" : "steel";
    assert.equal(shapes.at(-1).material, near);
  }
});

test("a box shows only the faces turned toward the eye", () => {
  const solid = box([0, 0, 0], [2, 3, 1], "steel");
  for (const camera of cameras) {
    const faces = draw([solid], camera).filter((s) => s.tone >= 0);
    assert.equal(faces.length, 3);
  }
});
