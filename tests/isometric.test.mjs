import assert from "node:assert/strict";
import test from "node:test";
import {
  compact,
  createIso,
  depthSort,
  fit,
} from "../.agents/skills/isometric/scripts/isometric.ts";
import { paint } from "../.agents/skills/isometric/scripts/parts.ts";

const { iso, slab, openBox } = createIso({ scale: 1, origin: [0, 0] });

test("x runs to the lower right, y to the lower left, z straight up", () => {
  const [ox, oy] = iso(0, 0, 0);
  const [xx, xy] = iso(1, 0, 0);
  const [yx, yy] = iso(0, 1, 0);
  const [zx, zy] = iso(0, 0, 1);
  assert.ok(xx > ox && xy > oy);
  assert.ok(yx < ox && yy > oy);
  assert.equal(zx, ox);
  assert.ok(zy < oy);
});

test("fit keeps every corner of every box inside the frame, less its pad", () => {
  const boxes = [
    { x: 0, y: 0, z: 0, w: 120, d: 40, h: 10 },
    { x: 30, y: 50, z: 5, w: 8, d: 8, h: 60 },
  ];
  const pad = 20;
  const frame = fit(boxes, { width: 600, pad });
  const { iso } = createIso(frame);
  for (const { x, y, z, w, d, h } of boxes)
    for (const [i, j, k] of [0, 1].flatMap((i) =>
      [0, 1].flatMap((j) => [0, 1].map((k) => [i, j, k])),
    )) {
      const [sx, sy] = iso(x + i * w, y + j * d, z + k * h);
      assert.ok(sx >= pad - 0.01 && sx <= frame.width - pad + 0.01);
      assert.ok(sy >= pad - 0.01 && sy <= frame.height - pad + 0.01);
    }
});

test("depthSort paints a box after the one it rests on and the one behind it", () => {
  const floor = { name: "floor", x: 0, y: 0, z: 0, w: 50, d: 50, h: 1 };
  const onTop = { name: "on top", x: 10, y: 10, z: 1, w: 5, d: 5, h: 5 };
  const back = { name: "back", x: 0, y: 0, z: 1, w: 5, d: 5, h: 5 };
  const front = { name: "front", x: 20, y: 20, z: 1, w: 5, d: 5, h: 5 };
  const order = depthSort([front, onTop, back, floor]).map((b) => b.name);
  assert.ok(order.indexOf("floor") < order.indexOf("on top"));
  assert.ok(order.indexOf("back") < order.indexOf("front"));
});

test("a square slab paints only its three faces toward the eye", () => {
  const markup = slab({ x: 0, y: 0, z: 0, w: 10, d: 10, h: 10 });
  const roles = [...markup.matchAll(/<polygon class="(iso-\w+)"/g)].map(
    (m) => m[1],
  );
  assert.deepEqual(roles.sort(), ["iso-left", "iso-right", "iso-top"]);
});

test("an open box puts its floor and far walls behind its contents, its near walls in front", () => {
  const { back, front } = openBox({
    x: 0,
    y: 0,
    w: 40,
    d: 30,
    h: 10,
    wall: 1,
    floor: 1,
  });
  assert.equal((back.match(/<polygon/g) ?? []).length, 3);
  assert.equal((front.match(/<polygon/g) ?? []).length, 2);
  assert.match(front, /fill-rule="evenodd"/);
});

test("fit centres a drawing by its weight, not its bounding box", () => {
  const body = { x: 0, y: 0, z: 0, w: 40, d: 40, h: 40 };
  const rod = { x: 40, y: 18, z: 18, w: 60, d: 1, h: 1 };
  const frame = fit([body, rod], { width: 600, height: 400, pad: 20 });
  const { iso } = createIso(frame);
  const [cx] = iso(20, 20, 20);
  const xs = [0, 40, 100].flatMap((x) => [0, 40].map((y) => iso(x, y, 0)[0]));
  const boxMiddle = (Math.min(...xs) + Math.max(...xs)) / 2;
  assert.ok(Math.abs(cx - 300) < Math.abs(boxMiddle - 300));
});

test("detail on a face turned away from the eye draws nothing", () => {
  const { face } = createIso();
  const seen = face([
    [0, 10, 0],
    [0, 10, 5],
    [5, 10, 5],
    [5, 10, 0],
  ]);
  const hidden = face([
    [0, 0, 0],
    [5, 0, 0],
    [5, 0, 5],
    [0, 0, 5],
  ]);
  assert.notEqual(seen, "");
  assert.equal(hidden, "");
});

test("extrude refuses a concave outline", () => {
  const { extrude } = createIso();
  const square = [
    [0, 0],
    [4, 0],
    [4, 4],
    [0, 4],
  ];
  const ell = [
    [0, 0],
    [4, 0],
    [4, 1],
    [1, 1],
    [1, 4],
    [0, 4],
  ];
  assert.doesNotThrow(() => extrude(square, 0, 1));
  assert.throws(() => extrude(ell, 0, 1), /convex/);
});

test("a barrel stays inside its bounding box, its near end facing the eye", () => {
  const { iso, barrel } = createIso();
  const numbers = (markup) =>
    [...markup.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
  const points = numbers(
    barrel({ x: 10, y: 0, z: 10, axis: "y", radius: 5, length: 8 }),
  );
  const box = [5, 15].flatMap((x) =>
    [0, 8].flatMap((y) => [5, 15].map((z) => iso(x, y, z))),
  );
  for (const k of [0, 1]) {
    const [low, high] = [Math.min, Math.max].map((f) =>
      f(...box.map((p) => p[k])),
    );
    assert.ok(points.every((p) => p[k] >= low - 0.01 && p[k] <= high + 0.01));
  }
  const roles = (axis) =>
    barrel({ x: 0, y: 0, z: 0, axis, radius: 5, length: 8 }).match(
      /class="(iso-\w+)" points="[^"]+"\/><path/,
    )[1];
  assert.equal(roles("y"), "iso-left");
  assert.equal(roles("x"), "iso-right");
});

test("a part joined to the one below has no line between them", () => {
  const { extrude, iso } = createIso();
  const top = [
    [0, 0],
    [4, 0],
    [4, 2],
    [4, 6],
    [0, 6],
  ];
  const onto = { x: 0, y: 0, z: 0, w: 4, d: 2, h: 5 };
  const line = (from, to) =>
    `M${iso(4, from, 5).join(" ")}L${iso(4, to, 5).join(" ")}`;
  assert.ok(extrude(top, 5, 3).includes(line(0, 2)));
  const joined = extrude(top, 5, 3, { onto });
  assert.ok(!joined.includes(line(0, 2)));
  assert.ok(joined.includes(line(2, 6)));
});

test("paint refuses parts that pass through each other, and allows touching", () => {
  const part = (x) => ({ box: { x, y: 0, z: 0, w: 4, d: 4, h: 4 }, svg: "" });
  assert.equal(paint([part(0), part(4)]), "");
  assert.throws(() => paint([part(0), part(3)]), /pass through each other/);
});

test("compact keeps every point exactly where it was", () => {
  const { slab } = createIso({ scale: 3.37, origin: [101.3, 57.9] });
  const svg = slab({ x: 0, y: 0, z: 0, w: 31, d: 17, h: 9, r: 4 });
  /** Every point of every outline, its steps added up. */
  const points = (markup) =>
    [...markup.matchAll(/ (?:d|points)="([^"]*)"/g)].flatMap(([, outline]) => {
      let at = [0, 0];
      return (outline.match(/[MLl]?[^MLlZ]+/g) ?? []).flatMap((run) => {
        const numbers = run.match(/-?(?:\d+\.?\d*|\.\d+)/g).map(Number);
        return Array.from({ length: numbers.length / 2 }, (_, n) => {
          const [x, y] = numbers.slice(n * 2, n * 2 + 2);
          at = run[0] === "l" ? [at[0] + x, at[1] + y] : [x, y];
          return at.map((v) => v.toFixed(2)).join(" ");
        });
      });
    });
  assert.ok(compact(svg).length < svg.length);
  assert.deepEqual(points(compact(svg)), points(svg));
});
