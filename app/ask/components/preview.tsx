"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Playback, usePlayback } from "@/components/playback";
import { useZoom } from "@/components/zoom";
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

const SCRIPT = LINES.map(({ kind, text }, i) => ({
  text,
  speed: kind === "command" ? TYPING_MS : 0,
  hold: i === LINES.length - 1 ? END_MS : HOLD_MS[kind],
}));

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

/** A partly typed shell command with a cursor at the insertion point. */
function Typed({ text, complete }: { text: string; complete: string }) {
  const program = complete.indexOf(" ");
  return (
    <>
      <span className={styles.program}>{text.slice(0, program)}</span>
      {colour(text.slice(program))}
      {text !== complete && <span className={styles.cursor} />}
    </>
  );
}

export function Preview() {
  const playback = usePlayback(SCRIPT);
  const { stage: root, step, leaving } = playback;
  const zoom = useZoom(root, playback.toggle);
  const shown = step + 1;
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
      {...zoom.props}
      className={`${styles.stage} ${zoom.props.className}`}
      data-leaving={leaving || undefined}
    >
      <div className={styles.viewport}>
        <div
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
          <div
            className={styles.screen}
            style={{ height }}
            role="img"
            aria-label="A coding agent's terminal: asked why checkout got slow, the agent sends Ask three tasks in one request. Ask returns the first answer while the other two run; a second request collects the fix, made on its own branch, and the other carts' matching bug."
          >
            <div ref={content} className={styles.session}>
              {LINES.slice(0, shown).map((line, n) => (
                <div
                  key={`${n}-${line.kind}`}
                  data-line
                  className={`${styles.line} ${styles[line.kind]}`}
                >
                  {line.kind === "you" && (
                    <span className={styles.mark}>›</span>
                  )}
                  {line.kind === "agent" && (
                    <span className={styles.mark}>●</span>
                  )}
                  {line.kind === "command" && (
                    <span className={styles.mark}>$</span>
                  )}
                  <span className={styles.text}>
                    {line.kind === "command" ? (
                      <Typed
                        text={n === step ? playback.text : line.text}
                        complete={line.text}
                      />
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
      <Playback {...playback} zoom={zoom} />
      {zoom.backdrop}
    </div>
  );
}
