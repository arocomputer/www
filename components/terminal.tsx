"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import { Playback, type usePlayback } from "./playback";
import styles from "./terminal.module.css";
import { useZoom } from "./zoom";

/** How many characters fit across the window at its own text size, and across the narrower one a phone gets. */
export const COLUMNS = 84;
export const NARROW = 48;

/** The window's width in each, in px. */
const WIDTH = { wide: 760, narrow: 424 };

const PHONE = "(max-width: 700px)";
const watch = (change: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/**
 * Whether the screen is a phone's. A session then prints itself `NARROW`
 * characters wide, as a program does in a narrower window, so its text is
 * large enough to read instead of shrinking with the window.
 */
export const useNarrow = () =>
  useSyncExternalStore(
    watch,
    () => matchMedia(PHONE).matches,
    () => false,
  );

/**
 * How far the window's end may rise above the bottom of the shot: to this many
 * px below its middle. A longer session then fills the view, as a terminal's
 * does, instead of leaving it half empty under the latest line.
 */
const REACH = 150;

/** A shot on a phone: less of a tilt, and never so close, or so far across, that a line leaves the screen. */
const gentle = ({ rx, ry, rz, zoom }: Camera): Camera => ({
  rx: rx * 0.6,
  ry: ry * 0.4,
  rz: rz * 0.35,
  zoom: Math.min(0.98, Math.max(0.9, zoom)),
});

/**
 * Tilt in degrees, zoom, and how many px right of the window's middle to look.
 * How high it looks is up to the session.
 */
export type Camera = {
  rx: number;
  ry: number;
  rz: number;
  zoom: number;
  x?: number;
};

/**
 * A window tilted in 3D, for the top of each product's page. It plays a
 * session while its camera goes to whatever just happened. The page gives the
 * `playback` (from `usePlayback`), the `camera` for the current step, how it
 * should `move` there, and the session as children: blocks marked `data-line`,
 * a blank row apart, each holding `Cells` (cells.tsx) up to `COLUMNS` wide, or
 * `NARROW` when `useNarrow` says so. Ai fills it with an editor instead. The
 * window grows to hold them. The camera follows the last block, or the rows
 * marked `data-focus` when there are any, but never past the window's end; and
 * across to anything marked `data-aim`.
 *
 * Every product shares the window but films it its own way: Ask's camera swings
 * wide from side to side, Diffuse's reads steadily down, nearly straight on,
 * and Ai's stays close over the code. Keep them apart when changing one.
 */
export function Terminal({
  icon: Icon,
  name,
  tag,
  color,
  text = color,
  label,
  playback,
  camera: shot,
  move,
  whole,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  name: string;
  /** A few words after the name in the title bar. */
  tag: string;
  /** The product's colour, for its mark. */
  color: string;
  /** That colour as text, if it needs to be lighter or darker to read well. */
  text?: string;
  /** What happens in the session, for screen readers. */
  label: string;
  playback: ReturnType<typeof usePlayback>;
  camera: Camera;
  /** How the camera gets there: a CSS duration and easing. */
  move: string;
  /** Under reduced motion, show all of a short session, flat, rather than its last shot. */
  whole?: boolean;
  children: ReactNode;
}) {
  const { stage: root, step, leaving } = playback;
  const zoom = useZoom(root, playback.toggle);
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const [focus, setFocus] = useState<{ y: number; x?: number }>({ y: 0 });
  const [room, setRoom] = useState(WIDTH.wide);
  const narrow = useNarrow();
  const camera = narrow ? gentle(shot) : shot;
  const fit = Math.min(1, room / (narrow ? WIDTH.narrow : WIDTH.wide));

  useEffect(() => {
    const sized = new ResizeObserver(([entry]) =>
      setRoom(entry.contentRect.width),
    );
    if (root.current) sized.observe(root.current);
    return () => sized.disconnect();
  }, [root]);

  useLayoutEffect(() => {
    const session = content.current;
    if (!session) return;
    // A block that animates in becomes its rows' offset parent, so add it up.
    const from = (element: HTMLElement, side: "offsetTop" | "offsetLeft") => {
      let sum = 0;
      let at: Element | null = element;
      while (at instanceof HTMLElement && session.contains(at)) {
        sum += at[side];
        at = at.offsetParent;
      }
      return sum;
    };
    const measure = () => {
      setHeight(session.offsetHeight);
      const marked = session.querySelectorAll<HTMLElement>("[data-focus]");
      const lines = session.querySelectorAll<HTMLElement>("[data-line]");
      const last = marked[marked.length - 1] ?? lines[lines.length - 1];
      const first = marked[0] ?? last;
      if (!last) return;
      const end = session.parentElement!.offsetTop + session.offsetHeight;
      const middle =
        (from(first, "offsetTop") +
          from(last, "offsetTop") +
          last.offsetHeight) /
        2;
      const aim = session.querySelector<HTMLElement>("[data-aim]");
      setFocus({
        y: Math.min(middle, Math.max(end / 2, end - REACH)),
        x:
          aim && !narrow
            ? from(aim, "offsetLeft") +
              (aim.offsetWidth - session.offsetWidth) / 2
            : undefined,
      });
    };
    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(session);
    return () => sized.disconnect();
  }, [step, narrow]);

  return (
    <div
      ref={root}
      {...zoom.props}
      className={`${styles.stage} ${zoom.props.className}`}
      data-leaving={leaving || undefined}
      data-start={step === 0 || undefined}
      data-whole={whole || undefined}
    >
      <div className={styles.viewport}>
        <div
          className={styles.plane}
          style={
            {
              "--accent": color,
              "--accent-text": text,
              "--rx": `${camera.rx}deg`,
              "--ry": `${camera.ry}deg`,
              "--rz": `${camera.rz}deg`,
              "--zoom": camera.zoom * fit,
              "--x": `${-(focus.x ?? camera.x ?? 0)}px`,
              "--y": `${-focus.y}px`,
              "--move": move,
            } as React.CSSProperties
          }
        >
          <div className={styles.titlebar}>
            <span className={styles.dots}>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.title}>
              <Icon className={styles.icon} />
              <span className={styles.name}>{name}</span>
              <span className={styles.tag}>{tag}</span>
            </span>
          </div>
          <div
            className={styles.screen}
            style={{ height }}
            role="img"
            aria-label={label}
          >
            <div ref={content} className={styles.session}>
              {children}
            </div>
          </div>
        </div>
      </div>
      <Playback {...playback} zoom={zoom} />
      {zoom.backdrop}
    </div>
  );
}
