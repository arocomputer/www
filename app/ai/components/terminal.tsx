import { Still } from "@/components/still";
import {
  etch,
  front,
  line,
  paint,
  screw,
  side,
  type Part,
} from "@/.opencode/skills/isometric/scripts/parts";
import { COLOURS } from "./colours";

/**
 * Your users bring their own plan: a card terminal on its base, one
 * account's card standing in its slot and the account on its screen, and
 * the other accounts' cards lying in a tray sunk into the base beside it,
 * each in its own colour, in the order the paragraph names them: ChatGPT,
 * Ollama Cloud and OpenRouter.
 *
 * The base is one solid; the tray is drawn into it, its floor, far walls
 * and cards clipped to the opening, as the panel's channel is.
 *
 * x runs along the base, y from its back (0) to its front (D), z up.
 */

const W = 52;
const D = 22;
const BASE = 3;
/** The terminal standing on the base. */
const T = { x: 3, y: 3, w: 22, d: 16, h: 30 };
const TOP = BASE + T.h;
const FRONT = T.y + T.d;
/** The slot across the terminal's top, and how far the card in it stands out. */
const SLOT = { x: T.x + 3, y: T.y + 6, w: 16, d: 1.4 };
const OUT = 10;
/** The tray sunk into the base, and the cards lying in it. */
const TRAY = { x0: 29, x1: 49, y0: 3, y1: 19, depth: 1.8 };
const CARD = { w: 18, d: 11.4, h: 0.6 };

export function Terminal() {
  return (
    <Still
      label="A card terminal with an orange card in its slot and an account on its screen, and two more cards, blue and yellow, lying in a tray sunk into its base."
      frame={[
        { x: 0, y: 0, z: 0, w: W, d: D, h: BASE },
        { ...T, z: BASE },
        { x: SLOT.x, y: SLOT.y, z: TOP, w: SLOT.w, d: SLOT.d, h: OUT },
      ]}
      draw={(iso) => {
        const { slab, quad, face, ring } = iso;

        // The base, with a lip etched along its front.
        const base = slab({
          x: 0,
          y: 0,
          z: 0,
          w: W,
          d: D,
          h: BASE,
          r: 3,
          detail:
            face(front(D, 32, 48, 1, 2)) +
            ring("left", [27.5, D, 1.5], 0.6) +
            Array.from({ length: 6 }, (_, n) =>
              line(iso, [W, 5 + n * 1.3, 0.8], [W, 5 + n * 1.3, 2.2]),
            ).join("") +
            face(side(W, 14, 18, 0.8, 2.2)) +
            // The tray's lip.
            quad(
              TRAY.x0 - 0.8,
              TRAY.y0 - 0.8,
              TRAY.x1 - TRAY.x0 + 1.6,
              TRAY.y1 - TRAY.y0 + 1.6,
              BASE,
            ),
        });

        // The tray: its floor and the two walls the eye can see, then the
        // cards, the top one set back so the one under it shows along its
        // front; all clipped to the opening.
        const { x0, x1, y0, y1, depth } = TRAY;
        const floor = BASE - depth;
        const opening = [
          iso.iso(x0, y0, BASE),
          iso.iso(x1, y0, BASE),
          iso.iso(x1, y1, BASE),
          iso.iso(x0, y1, BASE),
        ]
          .map(([sx, sy], n) => `${n ? "L" : "M"}${sx} ${sy}`)
          .join("");
        const cards: Part[] = COLOURS.slice(1).map((colour, k) => {
          const card = {
            x: x0 + 1,
            y: y0 + 4.4 - k * 3.8,
            z: floor + k * CARD.h,
            ...CARD,
          };
          const top = card.z + card.h;
          const shown = k === COLOURS.length - 2;
          return {
            box: card,
            svg: slab({
              ...card,
              r: 0.8,
              accent: colour,
              detail: shown
                ? quad(card.x + 2.4, card.y + 2.4, 4, 3, top) +
                  etch(iso, top, [
                    [card.x + 2.4, card.y + 3.9, card.x + 6.4, card.y + 3.9],
                    [card.x + 4.4, card.y + 2.4, card.x + 4.4, card.y + 5.4],
                  ]) +
                  quad(card.x + 13, card.y + 2.4, 2.6, 2.6, top) +
                  quad(card.x + 2.4, card.y + 7.6, 10, 0.7, top) +
                  quad(card.x + 2.4, card.y + 9, 6.5, 0.7, top)
                : "",
            }),
          };
        });
        const tray =
          `<clipPath id="terminal-tray"><path d="${opening}Z"/></clipPath>` +
          `<g clip-path="url(#terminal-tray)">` +
          quad(x0, y0, x1 - x0, y1 - y0, floor, "top") +
          face(front(y0, x0, x1, floor, BASE), "left") +
          face(side(x0, y0, y1, floor, BASE), "right") +
          paint(cards) +
          `</g>` +
          `<path class="iso-edge" d="${opening}Z"/>`;

        // The terminal: the account on its screen, the slot on its top, and
        // a light beside the slot in the colour of the card that's in.
        const screen = { x0: T.x + 3, x1: T.x + T.w - 3, z0: 19, z1: 29 };
        const body = slab({
          ...T,
          z: BASE,
          r: 2,
          detail:
            face(front(FRONT, screen.x0, screen.x1, screen.z0, screen.z1)) +
            face(
              front(
                FRONT,
                screen.x0 + 1,
                screen.x1 - 1,
                screen.z0 + 1,
                screen.z1 - 1,
              ),
              "top",
            ) +
            ring("left", [screen.x0 + 4, FRONT, 24], 1.8) +
            face(front(FRONT, screen.x0 + 7.5, screen.x1 - 2.5, 24.6, 25.4)) +
            face(front(FRONT, screen.x0 + 7.5, screen.x1 - 6, 22.6, 23.4)) +
            quad(SLOT.x, SLOT.y, SLOT.w, SLOT.d, TOP, "hollow") +
            quad(SLOT.x - 1, SLOT.y - 1, SLOT.w + 2, SLOT.d + 2, TOP) +
            // Where the reader taps a card, and the seam round the case.
            [1, 2, 3].map((n) => ring("top", [9, 15, TOP], n * 0.8)).join("") +
            line(
              iso,
              [T.x + T.w, T.y + 5, BASE + 1],
              [T.x + T.w, T.y + 5, TOP - 1],
            ) +
            Array.from({ length: 7 }, (_, n) =>
              line(
                iso,
                [T.x + T.w, T.y + 7.5, BASE + 4 + n * 1.2],
                [T.x + T.w, T.y + 13, BASE + 4 + n * 1.2],
              ),
            ).join("") +
            face(side(T.x + T.w, T.y + 8, T.y + 10, 22, 27)) +
            line(iso, [T.x + T.w, T.y + 8, 24.5], [T.x + T.w, T.y + 10, 24.5]) +
            screw(iso, "right", [T.x + T.w, T.y + 2.6, TOP - 3], 0.7) +
            screw(iso, "right", [T.x + T.w, T.y + 2.6, BASE + 3], 0.7) +
            line(
              iso,
              [screen.x0 + 2.2, FRONT, 21.4],
              [screen.x1 - 2.2, FRONT, 21.4],
            ) +
            `<g data-accent="${COLOURS[0]}">${quad(T.x + T.w - 4.5, T.y + 11, 1.8, 1.8, TOP, "light")}</g>`,
        });

        // The keys, raised off the front, three by four.
        const keys: Part[] = [0, 1, 2].flatMap((col) =>
          [0, 1, 2, 3].map((row) => {
            const key = {
              x: T.x + 4 + col * 5,
              y: FRONT,
              z: BASE + 3 + (3 - row) * 3.4,
              w: 4,
              d: 0.7,
              h: 2.4,
            };
            const yk = key.y + key.d;
            const mid = key.z + key.h / 2;
            const mark =
              row < 3
                ? line(iso, [key.x + 1.5, yk, mid], [key.x + 2.5, yk, mid])
                : ring("left", [key.x + 2, yk, mid], 0.6);
            return { box: key, svg: slab({ ...key, r: 0.3, detail: mark }) };
          }),
        );

        // The card that's in, its chip on the face toward the eye.
        const card = {
          x: SLOT.x + 0.5,
          y: SLOT.y + 0.4,
          z: TOP,
          w: SLOT.w - 1,
          d: 0.6,
          h: OUT,
        };
        const yf = card.y + card.d;
        const inserted = slab({
          ...card,
          accent: COLOURS[0],
          detail:
            face(front(yf, card.x + 2, card.x + 5.5, TOP + 3.5, TOP + 6.5)) +
            line(iso, [card.x + 2, yf, TOP + 5], [card.x + 5.5, yf, TOP + 5]) +
            line(
              iso,
              [card.x + 3.75, yf, TOP + 3.5],
              [card.x + 3.75, yf, TOP + 6.5],
            ) +
            face(
              front(
                yf,
                card.x + 0.1,
                card.x + card.w - 0.1,
                TOP + 7.8,
                TOP + 9,
              ),
            ) +
            face(front(yf, card.x + 8, card.x + 13, TOP + 5.6, TOP + 6.2)) +
            face(front(yf, card.x + 8, card.x + 11, TOP + 4, TOP + 4.6)),
        });

        return base + tray + body + paint(keys) + inserted;
      }}
    />
  );
}
