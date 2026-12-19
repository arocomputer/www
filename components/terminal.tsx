"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { Playback, type usePlayback } from "./playback";
import styles from "./terminal.module.css";
import { useZoom } from "./zoom";

/** How many characters fit across the window at its own text size. */
export const COLUMNS = 84;

/** Tilt in degrees, and zoom; the camera always centres on the latest line. */
export type Camera = { rx: number; ry: number; rz: number; zoom: number };

/**
 * A terminal window tilted in 3D, for the top of a product's page: Ask's and
 * Diffuse's. It plays a session while its camera glides to whatever just
 * happened. The page gives the `playback` (from `usePlayback`), the `camera`
 * for the current step, and the session as children: blocks marked `data-line`,
 * a blank row apart, each holding `Cells` (cells.tsx) up to `COLUMNS` wide. The
 * window grows to hold them. The camera follows the last block, or the rows
 * marked `data-focus` when there are any.
 */
export function Terminal({
  icon: Icon,
  name,
  tag,
  color,
  text = color,
  label,
  playback,
  camera,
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
  children: ReactNode;
}) {
  const { stage: root, step, leaving } = playback;
  const zoom = useZoom(root, playback.toggle);
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const [focus, setFocus] = useState(0);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const sized = new ResizeObserver(([entry]) =>
      setFit(Math.min(1, entry.contentRect.width / 760)),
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
      if (last) setFocus((top(first) + top(last) + last.offsetHeight) / 2);
    };
    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(session);
    return () => sized.disconnect();
  }, [step]);

  return (
    <div
      ref={root}
      {...zoom.props}
      className={`${styles.stage} ${zoom.props.className}`}
      data-leaving={leaving || undefined}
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
