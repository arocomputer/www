"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import frames from "./_data/terminal-demo.json";

const duration = frames.reduce((total, frame) => total + frame.duration, 0);
const starts = frames.map((_, i) =>
  frames.slice(0, i).reduce((total, frame) => total + frame.duration, 0),
);

/** Preserve captured terminal colors; recordings contain cells, never executable terminal escapes. */
function foreground(color: string) {
  if (/^[0-9a-f]{6}$/i.test(color)) return `#${color}`;
  const ansi: Record<string, string> = {
    default: "#deded8",
    black: "#000",
    red: "#cd0000",
    green: "#00cd00",
    brown: "#cdcd00",
    blue: "#0000ee",
    magenta: "#cd00cd",
    cyan: "#00cdcd",
    white: "#e5e5e5",
    brightblack: "#7f7f7f",
  };
  return ansi[color] || "#deded8";
}

/** Replay real PTY frames with a seekable clock; pause offscreen, in background tabs, and for reduced motion. */
export function TerminalDemo() {
  const container = useRef<HTMLElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foregroundTab, setForegroundTab] = useState(true);
  const ended = time >= duration;
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setPlaying(!motion.matches);
    preference();
    motion.addEventListener("change", preference);
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );
    if (container.current) observer.observe(container.current);
    const visibility = () => setForegroundTab(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!playing || !visible || !foregroundTab || ended) return;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = now - last;
      setTime((current) => Math.min(duration, current + elapsed));
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, foregroundTab, ended]);
  const index = Math.max(
    0,
    starts.findLastIndex((start) => start <= time),
  );
  const current = frames[index];
  return (
    <figure
      ref={container}
      className="e-demo e-demo-player"
      aria-label="Recorded e coding session"
    >
      <div
        className="e-demo-screen"
        tabIndex={0}
        role="region"
        aria-label="Recorded terminal. e explains a slug formatter bug, edits the JavaScript implementation, and runs four passing tests."
      >
        <pre aria-hidden="true">
          {current.rows.map((row, y) => (
            <span className="e-demo-row" key={y}>
              {row.map((cell, x) => (
                <span
                  key={x}
                  style={{
                    color: cell.reverse ? (cell.bg === "default" ? "#000" : foreground(cell.bg)) : foreground(cell.fg),
                    backgroundColor: cell.reverse ? foreground(cell.fg) : (cell.bg === "default" ? "transparent" : foreground(cell.bg)),
                    fontWeight: cell.bold ? 700 : 400,
                    fontStyle: cell.italic ? "italic" : "normal",
                  }}
                >
                  {cell.text.split(/(●|┃|├|└|↑|↓)/).map((part, i) => part === "●" && row[0].text.startsWith("●")
                    ? <span className="e-demo-tool-dot" key={i} />
                    : part === "┃"
                    ? <span className="e-demo-rail" key={i} />
                    : (part === "├" || part === "└") && /^[├└]/.test(row[0].text)
                    ? <span className="e-demo-tree" data-branch={part} key={i} />
                    : part === "↑" || part === "↓"
                    ? <svg key={i} className="e-demo-token-arrow" viewBox="0 0 10 20" aria-hidden="true"><path d={part === "↑" ? "M5 17V3M2 6l3-3 3 3" : "M5 3v14M2 14l3 3 3-3"} /></svg>
                    : part)}
                </span>
              ))}
            </span>
          ))}
          {!current.cursor.hidden && <span className="e-demo-cursor" style={{ left: `${current.cursor.x}ch`, top: `${current.cursor.y * 1.4}em` }} />}
        </pre>
      </div>
      <div className="e-demo-controls">
        <input
          aria-label="Demo timeline"
          type="range"
          min={0}
          max={duration}
          step={1}
          value={time}
          style={{ "--progress": `${time / duration * 100}%` } as CSSProperties}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setPlaying(false);
          }}
          onPointerUp={() => setPlaying(true)}
          onPointerCancel={() => setPlaying(true)}
          onKeyDown={(event) => {
            if (event.key === " " || event.key === "Enter") {
              event.preventDefault();
              if (ended) setTime(0);
              setPlaying((value) => !value);
            } else {
              setPlaying(false);
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
                event.preventDefault();
                const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1;
                setTime((value) => Math.max(0, Math.min(duration, value + direction * 100)));
              }
            }
          }}
          onChange={(event) => {
            setTime(Number(event.target.value));
          }}
          aria-valuetext={`${Math.floor(time / 1000)} of ${Math.ceil(duration / 1000)} seconds`}
        />
      </div>
      <figcaption className="e-visually-hidden">
        A real recorded session using GPT-5.6 Sol. e reads a small JavaScript
        project, streams its explanation, edits the slug formatter, and runs
        the existing tests. Idle pauses are shortened. No visitor input is executed.
        Drag the timeline to seek; playback resumes when released. With the
        timeline focused, Space pauses or resumes and arrow keys seek.
      </figcaption>
    </figure>
  );
}
