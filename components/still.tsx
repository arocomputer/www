import {
  createIso,
  fit,
  type Box,
} from "@/.agents/skills/isometric/scripts/isometric";
import styles from "./still.module.css";
import { Zoomable } from "./zoom";

/**
 * A still technical drawing, drawn with the isometric skill's kernel
 * (.agents/skills/isometric): one object, centred optically with room round
 * it, in a quiet card as wide as the text column and the same shape for
 * every drawing. It carries no labels; the text beside it says what it
 * shows. It renders on the server, once, with no script.
 *
 * `frame` is the object's main parts as boxes, which say how big it is and
 * where its weight sits; `draw` returns its SVG markup from the kernel's
 * helpers, bound to that frame.
 */
export function Still({
  label,
  frame,
  draw,
  pad = 44,
}: {
  /** What the drawing shows, for screen readers. */
  label: string;
  frame: Box[];
  draw: (iso: ReturnType<typeof createIso>) => string;
  /** The room kept round the object, in px of the drawing's 560 by 372 frame. */
  pad?: number;
}) {
  const fitted = fit(frame, { width: 560, height: 372, pad });
  // Etched lines drawn one after another become one path, to keep pages small.
  const svg = draw(createIso(fitted)).replace(
    /(<path class="iso-etch" d="[^"]*"\/>){2,}/g,
    (run) =>
      `<path class="iso-etch" d="${run.replace(/<path class="iso-etch" d="|"\/>/g, "")}"/>`,
  );
  return (
    <Zoomable>
      <figure className={styles.card}>
        <svg
          className={styles.drawing}
          viewBox={`0 0 ${fitted.width} ${fitted.height}`}
          role="img"
          aria-label={label}
        >
          <g className="iso" dangerouslySetInnerHTML={{ __html: svg }} />
        </svg>
      </figure>
    </Zoomable>
  );
}
