"use client";

import { useEffect, useRef } from "react";
import block from "@/app/assets/block/block.404.svg";
import styles from "./blocks.module.css";

/**
 * The 404 page's pile: dozens of Aro's blocks, wearing 404 in place of
 * A, R, O (app/assets/block/block.404.svg), rain down along the bottom of
 * the window and heap up, in a quiet grey. Hover one, pick it up, or hit it
 * with a block you're holding or have thrown, and it turns orange, blue or
 * yellow at random, then fades back to grey once you let it be. Blocks
 * knocking into each other on their own stay grey. The window's edges are
 * the walls, so a block thrown high bounces off the top in view.
 *
 * Each block is a rigid hexagon, the block's own outline, so what you see is
 * what collides. Physics is matter-js, loaded only here; each block is the
 * logo's shape coloured in, moved straight from the simulation each frame,
 * and blocks at rest sleep so a settled pile costs nothing. Under reduced
 * motion the pile is packed in rows and holds still.
 */

const COLOURS = ["orange", "blue", "yellow"];
/** How long a block keeps its colour after the last touch, before it fades. */
const LIT_MS = 700;

/** The block's outline in its 600-unit artwork, and the middle it turns about. */
const OUTLINE: [number, number][] = [
  [303, 60],
  [533, 149],
  [533, 418],
  [303, 540],
  [73, 418],
  [73, 149],
];
const MIDDLE = (() => {
  // The outline's centroid, which is where matter-js puts the body's position.
  let [area, x, y] = [0, 0, 0];
  OUTLINE.forEach(([x0, y0], i) => {
    const [x1, y1] = OUTLINE[(i + 1) % OUTLINE.length];
    const cross = x0 * y1 - x1 * y0;
    area += cross;
    x += (x0 + x1) * cross;
    y += (y0 + y1) * cross;
  });
  return [x / (3 * area), y / (3 * area)] as const;
})();

/** How many blocks fill the pile, and how big each is, for a stage this wide. */
function measure(width: number) {
  const size = width < 560 ? 64 : 92;
  return { size, count: Math.round((width / size) * 3.4) };
}

/** Rows of blocks packed side by side, for reduced motion: [x, y] middles. */
function packed(width: number, height: number, size: number, count: number) {
  const k = size / 600;
  const across = (533 - 73) * k;
  const rise = (418 - 149) * k + (540 - 418) * k;
  const floor = height - (540 - MIDDLE[1]) * k;
  const perRow = Math.floor(width / across);
  return Array.from({ length: count }, (_, n) => {
    const row = Math.floor(n / perRow);
    const x = (n % perRow) * across + across / 2 + (row % 2 ? across / 2 : 0);
    return [x, floor - row * rise] as const;
  });
}

const MOST = 120;

export function Blocks() {
  const stage = useRef<HTMLDivElement>(null);
  const shapes = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stop = () => {};
    let cancelled = false;

    const { width, height } = box.getBoundingClientRect();
    const { size, count } = measure(width);
    const n = Math.min(count, MOST);
    const k = size / 600;
    box.style.setProperty("--size", `${size}px`);
    box.style.setProperty("--middle-x", `${MIDDLE[0] * k}px`);
    box.style.setProperty("--middle-y", `${MIDDLE[1] * k}px`);
    const place = (i: number, x: number, y: number, angle: number) => {
      const el = shapes.current[i];
      if (el)
        el.style.transform = `translate(${x - MIDDLE[0] * k}px, ${y - MIDDLE[1] * k}px) rotate(${angle}rad)`;
    };

    if (still) {
      packed(width, height, size, n).forEach(([x, y], i) => place(i, x, y, 0));
      return;
    }

    (async () => {
      const Matter = await import("matter-js");
      if (cancelled) return;
      const {
        Engine,
        Query,
        Bodies,
        Body,
        Composite,
        Mouse,
        MouseConstraint,
        Events,
        Runner,
      } = Matter;

      const engine = Engine.create({ enableSleeping: true });
      engine.gravity.y = 1.1;

      const wall = 400;
      const right = Bodies.rectangle(width + wall / 2, 0, wall, height * 6, {
        isStatic: true,
      });
      const floor = Bodies.rectangle(
        width / 2,
        height + wall / 2,
        20000,
        wall,
        { isStatic: true },
      );
      const ceiling = Bodies.rectangle(width / 2, -wall / 2, 20000, wall, {
        isStatic: true,
      });
      Composite.add(engine.world, [
        floor,
        ceiling,
        Bodies.rectangle(-wall / 2, 0, wall, height * 6, { isStatic: true }),
        right,
      ]);

      const vertices = OUTLINE.map(([x, y]) => ({ x: x * k, y: y * k }));
      const bodies: Matter.Body[] = [];
      const which = new Map<number, number>();
      const timers: number[] = [];
      for (let i = 0; i < n; i++)
        timers.push(
          window.setTimeout(() => {
            const body = Bodies.fromVertices(
              size / 2 + Math.random() * (width - size),
              size + Math.random() * Math.max(0, height * 0.3 - size),
              [vertices],
              {
                friction: 0.6,
                frictionAir: 0.01,
                restitution: 0.2,
                sleepThreshold: 40,
              },
            );
            Body.setAngle(body, (Math.random() - 0.5) * 1.6);
            Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
            Composite.add(engine.world, body);
            bodies[i] = body;
            which.set(body.id, i);
            shapes.current[i]?.animate(
              [
                { opacity: 0, filter: "blur(10px)" },
                { opacity: 1, filter: "blur(0)" },
              ],
              { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            );
          }, i * 22),
        );

      const draw = () =>
        bodies.forEach((body, i) => {
          if (!body.isSleeping)
            place(i, body.position.x, body.position.y, body.angle);
        });

      const mouse = Mouse.create(box);
      // matter-js takes the wheel to zoom; give it back to the page.
      box.removeEventListener(
        "wheel",
        (mouse as unknown as { mousewheel: EventListener }).mousewheel,
      );
      const grab = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.1,
          render: { visible: false },
        },
      });
      Composite.add(engine.world, grab);
      const drop = () => {
        mouse.button = -1;
      };
      box.addEventListener("mouseleave", drop);
      Events.on(grab, "startdrag", () => box.setAttribute("data-holding", ""));
      Events.on(grab, "enddrag", () => box.removeAttribute("data-holding"));

      const fades = new Map<HTMLElement, number>();
      const touch = (body: Matter.Body) => {
        const el = shapes.current[which.get(body.id) ?? -1];
        if (!el) return;
        el.dataset.colour ??=
          COLOURS[Math.floor(Math.random() * COLOURS.length)];
        clearTimeout(fades.get(el));
        fades.set(
          el,
          window.setTimeout(() => {
            delete el.dataset.colour;
            fades.delete(el);
          }, LIT_MS),
        );
      };
      const thrown = new Set<Matter.Body>();
      Events.on(grab, "startdrag", () => {
        touch(grab.body);
        thrown.add(grab.body);
      });
      Events.on(engine, "collisionStart", ({ pairs }) =>
        pairs.forEach(({ bodyA, bodyB }) => {
          if (thrown.has(bodyA)) touch(bodyB);
          if (thrown.has(bodyB)) touch(bodyA);
        }),
      );
      Events.on(engine, "afterUpdate", () =>
        thrown.forEach((body) => {
          touch(body);
          if (grab.body !== body && body.speed < 0.3) thrown.delete(body);
        }),
      );
      const hover = () => {
        const [body] = Query.point(bodies.filter(Boolean), mouse.position);
        if (body) touch(body);
      };
      box.addEventListener("mousemove", hover);

      const resize = new ResizeObserver(() => {
        const now = box.getBoundingClientRect();
        Body.setPosition(right, { x: now.width + wall / 2, y: 0 });
        Body.setPosition(floor, { x: now.width / 2, y: now.height + wall / 2 });
        bodies.forEach((body) => {
          if (body.position.x > now.width)
            Body.setPosition(body, {
              x: now.width - size / 2,
              y: body.position.y,
            });
        });
      });
      resize.observe(box);

      const runner = Runner.create();
      Runner.run(runner, engine);
      Events.on(engine, "afterUpdate", draw);
      stop = () => {
        timers.forEach(clearTimeout);
        fades.forEach(clearTimeout);
        Runner.stop(runner);
        Engine.clear(engine);
        resize.disconnect();
        box.removeEventListener("mouseleave", drop);
        box.removeEventListener("mousemove", hover);
      };
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <div ref={stage} className={styles.stage} aria-hidden="true">
      {Array.from({ length: MOST }, (_, i) => (
        <div
          key={i}
          ref={(el) => {
            shapes.current[i] = el;
          }}
          className={styles.block}
          style={{ maskImage: `url(${block.src})` }}
        />
      ))}
    </div>
  );
}
