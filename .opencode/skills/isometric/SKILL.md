---
name: isometric
description: Draw a machine, a device, an enclosure or a board as an isometric line drawing in SVG, with every point computed by this skill's kernel. Use for /isometric, for a page's drawing or diagram, or when asked for an isometric or technical drawing.
disable-model-invocation: true
---

# Isometric drawing

Draw one real object as quiet line art. Faces are light, edges are hairlines,
and colour goes only on the part the surrounding text is about.

The kernel, [scripts/isometric.ts](scripts/isometric.ts), computes every point.
[scripts/parts.ts](scripts/parts.ts) draws the details real objects have. The
project supplies the colours.

The usual failure is a drawing that's correct and empty, bare boxes on a bare
base. Aim for a machine someone could take a screwdriver to, drawn calmly.

## Draw it

1. **Choose the object**, as in [Choose the object](#choose-the-object). Most
   bad drawings were the wrong object, and no detail saves one.
2. **List its real parts**, as in [List its real parts](#list-its-real-parts),
   before you draw any of them.
3. **Name the parts and the accent.** Say in one sentence what the accent marks, such as "the three heatsinks, one
   per task". If data drives the drawing, map a count to a count of parts and
   a state to a position.
4. **Block it out in boxes**, `{ x, y, z, w, d, h }`, before any detail, and
   render that. Proportions are cheap now and dear later.
5. **Frame it.** Pass the main parts as boxes, at every place they can be,
   to `fit` with a fixed `width` and `height`. It centres the object by where
   its weight sits, a little above the middle, so a thin part sticking out
   doesn't pull it off centre. Size the SVG from what it returns.
6. **Paint** the solids in `depthSort` order, inside an element with the
   `iso` class, with `STYLE` (or the project's own version of it) in scope.
7. **Curate the bare forms**, as in [Curate](#curate). If they aren't handsome with no detail,
   change them now.
8. **Add everything on your [parts list](#list-its-real-parts)**: whole parts
   first, then the detail on their faces, and curate again.
9. **Keep curating** until a pass finds nothing, then
   [check it's right](#then-check-its-right).

## Rules

1. **Every point comes from the kernel.** Give parts world coordinates and let
   `iso(x, y, z)` place them. A screen coordinate typed by hand breaks on the
   next change.
2. **One stroke width.** `fit` bakes the scale into the projection, so nothing
   is scaled with a transform and every edge stays one pixel.
3. **Solids never pass through each other.** Touching is fine. If two boxes
   overlap on every axis, no order paints them right: split one, or move it.
   A bar that runs under a gate means the gate is a plate on two posts.
4. **No shading.** Every face of a part has the same even tone, as in `STYLE`,
   and its edges give it form. A darker side reads as a shadow, above all where
   it starts halfway round a curve.
5. **Colour is the project's.** Map its surface, text and accent tokens onto
   `--iso-surface`, `--iso-ink` and `--iso-accent`. With no tokens, stay grey.
6. **Accent only what the text talks about.** One to three parts, lit with
   `accent: true`. A large solid patch of colour or ink outweighs everything
   else.
7. **Curate it.** A drawing that's correct isn't finished. Judge it beside its
   neighbours and improve it at least twice, as in [Curate](#curate), before
   anyone sees it.

## Choose the object

Decide this before drawing.

1. **See the neighbours.** Put every drawing already on the site in one
   [sheet](#curate). Say what family each page's objects belong to.
2. **Name this page's family** in a few words, from what the product does:
   computers, electrical gear, optical instruments. It's a kind of thing with
   many members, not one object. No other page has it.
3. **Pick one member for each idea.** Each is a real object whose working
   shows the idea with no caption: light split to two detectors for one change
   reaching two files. A container with things in it can stand for anything,
   so it says nothing.
4. **Give a set different outlines.** One wide, one round, one tall. If two
   could be described in the same words ("a box with drawers open"), replace
   one.
5. **Compare before you commit.** Block out at least two objects for any idea
   you aren't sure of, look at both, and keep one. Throwing one away costs
   minutes.

## List its real parts

Before drawing, write down what the real object is made of, as if you had to
order the pieces. Go through every solid and answer each question that applies:

| Ask of each part          | Draw                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| What holds it up or down? | a foot plate with two screws, a clamp and its knob, a post in a collar, a slot                                    |
| How is it put together?   | screws in a face's corners, a seam near the back, a cap or lip on a post                                          |
| How does it stay cool?    | a row of fins on top, vents down one side                                                                         |
| Who touches it, and how?  | a dial with a gripped edge and a pointer, keys with a mark on each, a switch, a handle                            |
| What does it read or say? | a nameplate with two lines of text, a screen in a bezel, a scale along an edge, a lamp                            |
| What plugs into it?       | ports in a row, a socket with contacts, a cable gland                                                             |
| What is inside or on it?  | chips with legs, small parts between traces, a tube with two rings for its lens, a surface with its grid of holes |
| What else does it need?   | the part its job depends on that you left out: a lens in the beam, spare lenses on a turret                       |

The last question makes the biggest difference: whole extra parts give a drawing
depth that lines on a box can't.

Then build each part from several solids, not one. A knob is a wide gripped
barrel with a narrower one on it. An eyepiece is a collar, a tube and a gripped
cup. A post is a plate, a rod and a collar.

**How much is enough.** Every main solid has at least two kinds of detail, and
every support shows what fixes it. [The sheet](#curate) prints how many lines
each drawing is made of: with fewer than half the best neighbour's, it isn't
finished. Put the detail where the object has it, and leave the rest of each
face calm: more lines in an empty middle is noise.

If the project already has finished drawings, read two before you start, and
match them. Its `AGENTS.md` may name them under an `Isometric` heading, with
where its own `STYLE` lives.

## World

x runs to the lower right on screen, y to the lower left, and z up. The eye
looks down from the corner with the largest x and y, so a box shows its top,
its left face (facing +y) and its right face (facing +x).

Use the object's real proportions, in units where its longest side is 100 to 200. Turn its long side along x, and put the face with the most to read
(ports, bays, a panel) on the left face.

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
project with one writes its own version in its tokens instead, with its dark
mode; keep the class names, and change the two together when a role changes.

Give `face` its corners counter-clockwise as seen from outside: detail on a
face turned away from the eye then draws nothing, as the face doesn't.

Each helper returns SVG markup. Pass a part's detail as its `detail`, so it
paints with the part and takes its accent; paint loose detail last.
`accent` is `true` for `--iso-accent`, or a name the page's CSS maps to a
colour with `[data-accent="name"]`. In React, set it with
`dangerouslySetInnerHTML` on a `<g>` inside a server component; the drawing
then ships no script. Import the kernel from this skill's `scripts/` folder
where the project keeps a copy of the skill, such as
`.opencode/skills/isometric/scripts/isometric`; otherwise copy the two files in.

| Function                                    | For                                                                                                                    |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `fit(boxes, { width, height, pad })`        | the scale and origin; with a `height`, the object centred optically by its weight, else the height it needs            |
| `createIso({ scale, origin })`              | the projection, with the helpers below bound to it                                                                     |
| `iso(x, y, z)`                              | one world point on screen                                                                                              |
| `slab(box)`                                 | a solid box, its corners rounded in plan by `r`; `accent` lights it, `detail` is markup on its faces                   |
| `cylinder({ x, y, z, radius, h })`          | disks, posts, capacitors, a database                                                                                   |
| `barrel({ x, y, z, axis, radius, length })` | a cylinder on its side, along `x` or `y` toward the eye: a lens, a knob, a wheel on edge; `floor` sinks it into a slot |
| `extrude(points, z, h)`                     | a raised convex outline; split a concave one into convex parts, joined with no line by `onto`                          |
| `openBox({ ...box, wall, floor })`          | an enclosure with its lid off: paint `back`, its contents, then `front`                                                |
| `face(points, role)`                        | any flat polygon in world points: etched detail, a `light`, or a face of its own                                       |
| `quad(x, y, w, d, z)`                       | a flat rectangle on a top                                                                                              |
| `seg(a, b)`                                 | a line between two screen points from `iso`                                                                            |
| `ring(plane, centre, r)`                    | a circle on a face: a fan, a port, a dial                                                                              |
| `onPlane(plane, point)`                     | a transform that lays text or an icon flat on a face                                                                   |
| `depthSort(items, boxOf)`                   | paint order, back to front                                                                                             |

`scripts/parts.ts` has the details. Each takes the `iso` from `createIso` first,
and returns etched markup to pass as a solid's `detail`:

| Function                                                | For                                                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `screw(iso, plane, at, radius)`                         | a screw's head                                                                                          |
| `grip(iso, { x, y, z, axis, radius, from, to, count })` | the grip round a knob, a ring or a wheel: pass the barrel's or cylinder's own place and radius          |
| `rows(iso, from, to, step, count, long)`                | vents, fins and louvres; with `long`, a scale whose every `long`th mark is full length                  |
| `line(iso, from, to)`                                   | a line between two world points: text on a label, a seam, a pointer                                     |
| `etch(iso, z, lines)`                                   | lines on a top                                                                                          |
| `front(y, x0, x1, z0, z1)`, `side(x, y0, y1, z0, z1)`   | a rectangle on a left or right face, for `face`: a nameplate, a screen, a port                          |
| `paint(parts)`                                          | the parts' markup in `depthSort` order, each `{ box, svg }`; it throws when two pass through each other |

A gripped knob, on a wall facing +x:

```ts
const at = { x: wall, y: 7, z: 26, axis: "x", radius: 5 } as const;
const svg = barrel({
  ...at,
  length: 3,
  detail:
    grip(iso, { ...at, from: 0.5, to: 2.5, count: 17 }) +
    ring("right", [wall + 3, at.y, at.z], 3.6),
});
```

Keep the drawing light: it's sent with the page. Draw circles with `ring`, which
is one arc, not a polygon, and pass the finished markup through `compact`, which makes it about a quarter shorter and changes nothing you can see.

The kernel's tests are in this skill's `tests/` folder.

## Detail

Detail is what makes a box read as a machine. It takes the etch role, lighter
than an edge, so a face full of it still reads as one face. If detail comes out
as dark as the outlines, something is wrong.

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

## What clean looks like

- **One body.** A single large, simple form holds the drawing together, and
  everything else stands on it or hangs from it.
- **Calm faces.** Gather a face's detail in one or two places, where the real
  object has it, and leave room round it.
- **Real parts, not bare boxes.** An empty box looks unfinished. Give each part
  what the real one has, from your [parts list](#list-its-real-parts). Every
  detail does a job you could name.
- **Soft corners.** Round what's moulded or machined (`r` on a slab). Keep hard
  corners for glass, sheet metal and paper. Use `cylinder` and `barrel`: a
  drawing made only of boxes looks like packing.
- **Colour with room round it.** Lit parts don't overlap each other or hide
  behind anything. They're alike in size, evenly spaced, and read first.
- **Clear joins.** Nothing floats, and you can see what holds each part up: if a
  wide part hides its support, put a block or post under it where it shows.
- **Built, not propped.** Hold a part the way the real object does, such as in a
  slot in one solid stand (`barrel`'s `floor`), never between loose blocks. Show
  the opening: a `hollow` face larger than the part, so a dark gap rings it. What
  is one piece has no line across it (`extrude`'s `onto`).
- **Flush or clearly apart.** Where two parts meet, give them the same outline
  and the same corner radius, or step one in by enough to see. Nearly the same
  leaves a sliver that looks like a mistake. A plate lying on a body does this
  when it's about as tall as its inset: its far edges land on the body's. Keep
  it under half as tall as its inset. A part behind another is hidden
  fully or shown properly, never by a scrap.
- **Round things share a centre.** A tube, the ring under it and the rounded
  end it stands on are about one axis, set once as a constant. Two lengths of
  one tube are one width.
- **Lines that don't collide.** An etched line never runs into an edge or along
  one, or the face reads as folded. Two edges never run side by side a hair
  apart, two shapes never just touch, and a line never ends at another part's
  corner. Lines along x fall together on screen when their `y - z` is the
  same, and lines along y when their `x - z` is: move one of them.

## Let the text explain

A drawing beside a paragraph carries no labels, callouts, legends or numbered
pointers: the paragraph says what it shows. Leave out the floor grid and
shadows too. The object sits alone in a card as wide as the text, with room
round it. Add labels only when a drawing stands on its own;
then see [Labels](#labels).

## Labels

Only for a drawing that stands alone. Set them in a row above the object, a
name over a value in the page's small text, each joined to its part by a
straight leader from a small ring to a mark beside the name: a square in the
part's colour, or in ink. Give each label its own column so none collide, and
leave room for the longest. Never put text on the object to explain it; text
lies on a face (`onPlane`) only when it is printed there in life.

## Curate

With the project's site running, put the page's drawings in one image with the
pages they sit beside:

```sh
node <this skill's folder>/scripts/sheet.mjs sheet.png http://localhost:3000/new http://localhost:3000/old
```

With no site, write the drawing to an SVG file and give its `file://` URL: never
judge a drawing you haven't seen.

Open the sheet for the set. It hides small faults, so also open every close-up
saved beside it (`sheet-1.png` and so on) and follow each part's outline all the
way round: where it meets the next part, passes behind one, or turns a corner.

For each drawing, write down what's wrong, the worst first, then fix it and take
a new sheet. Make at least two passes, and stop only when a pass finds nothing.
"It renders" and "it's fine" aren't findings: if you can't name a fault, compare
the drawing with the best neighbour and say which is better and why.

Ask, in this order:

1. **The set.** Is it one family, with no two alike? Would it look at home beside
   its neighbours, or would you pick it out as the newcomer?
2. **The thumbnail.** Can you still tell what the object is, and which parts are
   lit?
3. **The idea.** Would someone who read only the heading see why it's this
   object?
4. **The detail.** Is every item on your [parts list](#list-its-real-parts) drawn?
   Point at the emptiest solid and say what the real one has there. Compare the
   line counts with the best neighbour's.
5. **The form.** Does it meet [What clean looks like](#what-clean-looks-like),
   point by point, in the close-up?
6. **What to remove.** Take out anything whose job you can't name, and anything
   that looks like a brand's mark.

The sheet also prints how much of its frame each drawing fills, how far off
centre it is, and how many lines it's made of. Keep those near the neighbours' numbers.

If the object itself is the fault, go back and choose another. Don't decorate
it.

### Then check it's right

- Every edge is the same width on screen.
- Nothing shows through a face that should hide it. If something does, two
  solids pass through each other or the order is wrong.
- Nothing is clipped at the frame's edges.
- The smallest repeated part still reads, on a phone too.
- The accent is on what the text is about, and nowhere else.
- In dark mode the faces still stand out from the page, etched detail still
  reads, and a lit part's colour isn't muddy: mix it toward white there.
