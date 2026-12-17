---
name: isometric
description: Draw a technical subject (a machine, a device, an enclosure, a board) as an isometric line drawing in SVG, every point computed from world coordinates by this skill's kernel. Use for a page's drawing or diagram, or when asked for an isometric or technical drawing.
disable-model-invocation: true
---

# Isometric drawing

Draw one real object as quiet line art: light faces, hairline edges, and colour
only on the part the surrounding text is about. The kernel,
[scripts/isometric.ts](scripts/isometric.ts), computes every point; the project
supplies the colours.

## Rules

1. **Every point comes from the kernel.** Give parts world coordinates and let
   `iso(x, y, z)` place them. A screen coordinate typed by hand breaks on the
   next change.
2. **One stroke width.** `fit` bakes the scale into the projection, so nothing
   is scaled with a transform and every edge stays one pixel.
3. **Solids never pass through each other.** Touching is fine. If two boxes
   overlap on every axis, no order paints them right: split one, or move it.
   A bar that runs under a gate means the gate is a plate on two posts.
4. **Shade by role, not by hue.** Faces take the roles in `STYLE`: tops
   lightest, left faces next, right faces darkest, in small steps.
5. **Colour is the project's.** Map its surface, text and accent tokens onto
   `--iso-surface`, `--iso-ink` and `--iso-accent`. With no tokens, stay grey.
6. **Accent only what the text talks about.** One to three parts, lit with
   `accent: true`. A large solid patch of colour or ink outweighs everything
   else.
7. **Look at it.** Render it and judge it by eye, light and dark, at its
   display width and on a phone, before you call it done.

## Let the text explain

A drawing beside a paragraph carries no labels, callouts, legends or numbered
pointers: the paragraph says what it shows. Leave out the floor grid and
shadows too. The object sits alone in a card as wide as the text, with room
round it. Add labels only when a drawing stands on its own;
then see [Labels](#labels).

## World

x runs to the lower right on screen, y to the lower left, and z up. The eye
looks down from the corner with the largest x and y, so a box shows its top,
its left face (facing +y) and its right face (facing +x).

Use the object's real proportions, in units where its longest side is 100 to 200. Turn its long side along x, and put the face with the most to read
(ports, bays, a panel) on the left face.

## Draw it

1. **Choose the object and its accent.** Name the object and each part. Say
   in one sentence what the accent marks, such as "the three heatsinks, one
   per task". If data drives the drawing, map a count to a count of parts and
   a state to a position.
2. **Block it out in boxes**, `{ x, y, z, w, d, h }`, before any detail, and
   render that. Proportions are cheap now and dear later.
3. **Frame it.** Pass the main parts as boxes, at every place they can be,
   to `fit` with a fixed `width` and `height`. It centres the object by where
   its weight sits, a little above the middle, so a thin part sticking out
   doesn't pull it off centre. Size the SVG from what it returns.
4. **Paint** the solids in `depthSort` order, inside an element with the
   `iso` class, with `STYLE` (or the project's own version of it) in scope.
5. **Add detail on faces**, as below.
6. **Render and check**, as below.

## Kernel

```ts
import { createIso, depthSort, fit, STYLE } from "./scripts/isometric.ts";

const frame = fit(boxes, { width: 672, height: 380, pad: 48 });
const { slab, openBox, quad, ring } = createIso(frame);
const tray = openBox({ x: 0, y: 0, w: 120, d: 70, h: 8, wall: 1, floor: 1 });
const parts = [
  { box, svg: slab({ ...box, accent: true, detail: quad(2, 2, 6, 4, box.h) }) },
];
const svg =
  tray.back +
  depthSort(parts, (p) => p.box)
    .map((p) => p.svg)
    .join("") +
  tray.front;
```

`STYLE` is the roles' look for a page with no design system of its own. A
project with one writes its own version in its tokens instead, as this repo
does in `components/still.module.css` (with its dark mode); keep the class
names, and change the two together when a role changes.

Give `face` its corners counter-clockwise as seen from outside: detail on a
face turned away from the eye then draws nothing, as the face doesn't.

Each helper returns SVG markup. Pass a part's detail as its `detail`, so it
paints with the part and takes its accent; paint loose detail last.
`accent` is `true` for `--iso-accent`, or a name the page's CSS maps to a
colour with `[data-accent="name"]`. In React, set it with
`dangerouslySetInnerHTML` on a `<g>` inside a server component; the drawing
then ships no script. In this repo, import the kernel from
`@/.agents/skills/isometric/scripts/isometric`; in another project, copy the
file in.

| Function                             | For                                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `fit(boxes, { width, height, pad })` | the scale and origin; with a `height`, the object centred optically by its weight, else the height it needs |
| `createIso({ scale, origin })`       | the projection, with the helpers below bound to it                                                          |
| `iso(x, y, z)`                       | one world point on screen                                                                                   |
| `slab(box)`                          | a solid box, its corners rounded in plan by `r`; `accent` lights it, `detail` is markup on its faces        |
| `cylinder({ x, y, z, radius, h })`   | disks, posts, capacitors, a database                                                                        |
| `extrude(points, z, h)`              | a raised convex outline; split a concave one into convex parts                                              |
| `openBox({ ...box, wall, floor })`   | an enclosure with its lid off: paint `back`, its contents, then `front`                                     |
| `face(points, role)`                 | any flat polygon in world points: etched detail, a `light`, or a face of its own                            |
| `quad(x, y, w, d, z)`                | a flat rectangle on a top                                                                                   |
| `seg(a, b)`                          | a line between two screen points from `iso`                                                                 |
| `ring(plane, centre, r)`             | a circle on a face: a fan, a port, a dial                                                                   |
| `onPlane(plane, point)`              | a transform that lays text or an icon flat on a face                                                        |
| `depthSort(items, boxOf)`            | paint order, back to front                                                                                  |

Its tests are in `tests/drawing/isometric.test.mjs`.

## Detail

Detail is what makes a box read as a machine. Draw it with `quad`, `face`,
`ring` and `seg`, which take the etch role.

- Vents and fins are rows of short parallel lines.
- Bays, doors and panels are rectangles inset from a face's edges.
- Chips, cells and keys are grids of small quads on a top.
- A fan or a port is a ring, with a smaller ring for the hub.
- A status light is a small `quad` or `face` with the `light` role: the one
  detail in solid accent.
- Memory, cards and blades are thin slabs standing in a row.

The smallest repeated part must read at the display width: about 4 px on its
short side. Below that, draw fewer, larger parts.

## Enclosures and exploded views

An open box paints its floor and far walls, then what it holds, then its near
walls and rim. What it holds may stand taller than the walls, and must not
pass through them.

An exploded view lifts layers along z with gaps. A layer floating over
another of the same footprint hides all of it but a strip along its two front
edges, so put the lower layer's detail there, or keep the gap small.

## Labels

Only for a drawing that stands alone. Set them in a row above the object, a
name over a value in the page's small text, each joined to its part by a
straight leader from a small ring to a mark beside the name: a square in the
part's colour, or in ink. Give each label its own column so none collide, and
leave room for the longest. Never put text on the object to explain it; text
lies on a face (`onPlane`) only when it is printed there in life.

## Check

Render the page, or the SVG in a headless browser, and look at:

- Every edge is the same width on screen.
- Nothing shows through a face that should hide it. If something does, two
  solids pass through each other or the order is wrong.
- Nothing is clipped at the frame's edges.
- The smallest repeated part still reads, on a phone too.
- The accent is on what the text is about, and nowhere else.
- In dark mode the tops are still the lightest faces, etched detail still
  reads, and a lit part's colour isn't muddy: mix it toward white there.
