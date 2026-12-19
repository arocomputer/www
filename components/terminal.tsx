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

/** A shot on a phone: less of a tilt, and never so close that a line leaves the screen. */
const gentle = ({ rx, ry, rz, zoom }: Camera): Camera => ({
  rx: rx * 0.6,
  ry: ry * 0.4,
  rz: rz * 0.35,
  zoom: Math.min(0.98, Math.max(0.9, zoom)),
});

/** Tilt in degrees, and zoom; what it centres on is up to the session. */
export type Camera = { rx: number; ry: number; rz: number; zoom: number };

/**
 * A terminal window tilted in 3D, for the top of a product's page: Ask's and
 * Diffuse's. It plays a session while its camera glides to whatever just
 * happened. The page gives the `playback` (from `usePlayback`), the `camera`
 * for the current step, and the session as children: blocks marked `data-line`,
 * a blank row apart, each holding `Cells` (cells.tsx) up to `COLUMNS` wide, or
 * `NARROW` when `useNarrow` says so. The
 * window grows to hold them. The camera follows the last block, or the rows
 * marked `data-focus` when there are any, but never past the window's end.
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
  glide,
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
  /** Move there over this many ms at an even pace, to read along. Otherwise it eases in quickly. */
  glide?: number;
  children: ReactNode;
}) {
  const { stage: root, step, leaving } = playback;
  const zoom = useZoom(root, playback.toggle);
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const [focus, setFocus] = useState(0);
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
    const top = (element: HTMLElement) => {
      let y = 0;
      let at: Element | null = element;
      while (at instanceof HTMLElement && session.contains(at)) {
        y += at.offsetTop;
        at = at.offsetParent;
      }
      return y;
    };
    const measure = () => {
      setHeight(session.offsetHeight);
      const marked = session.querySelectorAll<HTMLElement>("[data-focus]");
      const lines = session.querySelectorAll<HTMLElement>("[data-line]");
      const last = marked[marked.length - 1] ?? lines[lines.length - 1];
      const first = marked[0] ?? last;
      if (!last) return;
      const bar = session.parentElement!.offsetTop;
      const end = bar + session.offsetHeight;
      const middle = bar + (top(first) + top(last) + last.offsetHeight) / 2;
      setFocus(Math.min(middle, Math.max(end / 2, end - REACH)));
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
      data-glide={glide ? true : undefined}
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
              "--focus": `${-focus}px`,
              "--glide-time": glide && `${glide}ms`,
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
