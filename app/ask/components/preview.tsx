"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Ask } from "@/app/assets/icons/ask";
import styles from "./preview.module.css";

/**
 * The top of Ask's page: a coding agent's terminal, tilted in 3D, playing one
 * session while a camera glides to whatever just happened. You ask; the agent
 * hands Ask three tasks in one `start`; Ask's JSON comes back with the first
 * answer while two still run; `collect` brings the rest, the fix on its own
 * worktree branch. The requests and responses are as Ask's docs
 * (docs/requests.md in arocomputer/ask) give them, so check those before
 * editing.
 *
 * It plays while on screen, then starts over. Under reduced motion it shows
 * the whole session, finished, at rest.
 */

type Line = {
  kind: "you" | "agent" | "command" | "output";
  text: string;
  /** Where the camera looks while this line is the latest. */
  camera: Camera;
};

/** Tilt in degrees, and zoom; the camera always centres on the latest line. At the end it pulls BACK. */
type Camera = { rx: number; ry: number; rz: number; zoom: number };

const FLAT: Camera = { rx: 0, ry: 0, rz: 0, zoom: 0.9 };
const TILT: Camera = { rx: 22, ry: -18, rz: 6, zoom: 1.08 };
const CLOSE: Camera = { rx: 26, ry: -12, rz: 4, zoom: 1.22 };
const BACK: Camera = { rx: 14, ry: -24, rz: 8, zoom: 0.78 };

const START = `ask <<'EOF'
{"start": [
  {"prompt": "Find why checkout got slow"},
  {"prompt": "Fix it, with a test", "model": "claude/opus", "worktree": true},
  {"prompt": "Check the other carts for the same mistake",
   "model": "opencode-go/glm-5.3"}
], "wait": 100}
EOF`;

const COLLECT = `ask <<<'{"collect": ["p0q8zz", "m7c1rd"], "wait": 100}'`;

const LINES: Line[] = [
  {
    kind: "you",
    text: "Checkout got slow. Find out why, fix it, and check the other carts.",
    camera: FLAT,
  },
  {
    kind: "agent",
    text: "I'll hand this to three subagents, each on its own model.",
    camera: TILT,
  },
  { kind: "command", text: START, camera: TILT },
  {
    kind: "output",
    text: `{"tasks": [
  {"id": "k3f9a2", "state": "succeeded",
   "answer": "Checkout calls lookupPrice once per item in src/checkout/total.ts:40, so a 30-item cart makes 30 queries."},
  {"id": "p0q8zz", "state": "running", "activity": "edit src/pricing/lookup.ts"},
  {"id": "m7c1rd", "state": "running", "activity": "grep 'lookupPrice' src/cart"}
]}`,
    camera: CLOSE,
  },
  {
    kind: "agent",
    text: "The first answer is in: one query per item. Waiting on the fix.",
    camera: TILT,
  },
  { kind: "command", text: COLLECT, camera: TILT },
  {
    kind: "output",
    text: `{"tasks": [
  {"id": "p0q8zz", "state": "succeeded",
   "answer": "Prices now load in one query. The new test fails before the fix and passes after.",
   "worktree": {"path": "~/.ask/worktrees/checkout-prices", "branch": "ask/checkout-prices"},
   "changes": [{"path": "src/checkout/total.ts", "change": "modified"},
               {"path": "src/pricing/lookup.ts", "change": "modified"},
               {"path": "test/checkout/prices.test.ts", "change": "added"}]},
  {"id": "m7c1rd", "state": "succeeded",
   "answer": "Saved carts (src/cart/saved.ts:18) and quick-buy (src/cart/quick.ts:31) make the same per-item lookup."}
]}`,
    camera: CLOSE,
  },
  {
    kind: "agent",
    text: "Fixed on ask/checkout-prices, with a test. Saved carts and quick-buy have the same bug; want me to fix those too?",
    camera: BACK,
  },
];

const TYPING_MS = 14;
const HOLD_MS: Record<Line["kind"], number> = {
  you: 1600,
  agent: 1400,
  command: 900,
  output: 2600,
};
const END_MS = 6000;

/** How long line `n` takes from appearing until the next one. */
function lengthOf(line: Line) {
  const typing = line.kind === "command" ? line.text.length * TYPING_MS : 0;
  return typing + HOLD_MS[line.kind];
}

/** JSON's pieces: a quoted string (a key when a colon follows), or a number or boolean. */
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|\d+)\b/g;

/** Colour JSON by role: keys recede, strings read, numbers and booleans pop. */
function colour(text: string) {
  const runs: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const [whole, string, colon, literal] = match;
    runs.push(text.slice(last, match.index));
    const kind = literal ? styles.literal : colon ? styles.key : styles.string;
    runs.push(
      <span key={match.index} className={kind}>
        {string ?? literal}
      </span>,
    );
    if (colon) runs.push(colon);
    last = match.index + whole.length;
  }
  runs.push(text.slice(last));
  return runs;
}

/** A command typing itself out, with a block cursor while it does. */
function Typed({ text, still }: { text: string; still: boolean }) {
  const [shown, setShown] = useState(still ? text.length : 0);
  useEffect(() => {
    if (still) return;
    const timer = setInterval(
      () => setShown((n) => (n >= text.length ? n : n + 1)),
      TYPING_MS,
    );
    return () => clearInterval(timer);
  }, [text, still]);
  const done = still || shown >= text.length;
  const program = text.indexOf(" ");
  const typed = text.slice(0, shown);
  return (
    <>
      <span className={styles.program}>{typed.slice(0, program)}</span>
      {colour(typed.slice(program))}
      {!done && <span className={styles.cursor} />}
    </>
  );
}

export function Preview() {
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const [count, setCount] = useState(1);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [focus, setFocus] = useState(0);
  const [fit, setFit] = useState(1);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(motion.matches);
    update();
    motion.addEventListener("change", update);
    const seen = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    // The terminal is drawn at one size and scaled to fit narrow screens.
    const sized = new ResizeObserver(([entry]) =>
      setFit(Math.min(1, entry.contentRect.width / 760)),
    );
    if (root.current) {
      seen.observe(root.current);
      sized.observe(root.current);
    }
    return () => {
      motion.removeEventListener("change", update);
      seen.disconnect();
      sized.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!visible || still) return;
    if (count === LINES.length) {
      const fade = setTimeout(() => setLeaving(true), END_MS);
      const again = setTimeout(() => {
        setCount(1);
        setLeaving(false);
      }, END_MS + 600);
      return () => {
        clearTimeout(fade);
        clearTimeout(again);
      };
    }
    const next = setTimeout(
      () => setCount(count + 1),
      lengthOf(LINES[count - 1]),
    );
    return () => clearTimeout(next);
  }, [count, visible, still]);

  const shown = still ? LINES.length : count;

  useLayoutEffect(() => {
    const session = content.current;
    if (!session) return;
    const measure = () => {
      setHeight(session.offsetHeight);
      const lines = session.querySelectorAll<HTMLElement>("[data-line]");
      const line = lines[lines.length - 1];
      if (line) setFocus(line.offsetTop + line.offsetHeight / 2);
    };
    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(session);
    return () => sized.disconnect();
  }, [shown]);

  const camera = LINES[shown - 1].camera;
  return (
    <div
      ref={root}
      className={styles.stage}
      role="img"
      aria-label="A coding agent's terminal: asked why checkout got slow, the agent sends Ask three tasks in one request. Ask returns the first answer while the other two run; a second request collects the fix, made on its own branch, and the other carts' matching bug."
      data-leaving={leaving || undefined}
    >
      <div
        ref={plane}
        className={styles.plane}
        style={
          {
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
            <Ask className={styles.icon} />
            <span className={styles.name}>Ask</span>
            <span className={styles.tag}>Subagents for your agent</span>
          </span>
        </div>
        <div className={styles.screen} style={{ height }}>
          <div ref={content} className={styles.session}>
            {LINES.slice(0, shown).map((line, n) => (
              <div
                key={`${n}-${line.kind}`}
                data-line
                className={`${styles.line} ${styles[line.kind]}`}
              >
                {line.kind === "you" && <span className={styles.mark}>›</span>}
                {line.kind === "agent" && (
                  <span className={styles.mark}>●</span>
                )}
                {line.kind === "command" && (
                  <span className={styles.mark}>$</span>
                )}
                <span className={styles.text}>
                  {line.kind === "command" ? (
                    <Typed text={line.text} still={still} />
                  ) : line.kind === "output" ? (
                    colour(line.text)
                  ) : (
                    line.text
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
