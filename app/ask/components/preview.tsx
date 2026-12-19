"use client";

import { usePlayback } from "@/components/playback";
import { fold, paint } from "@/components/ansi";
import { Cells } from "@/components/cells";
import {
  COLUMNS,
  NARROW,
  Terminal,
  useNarrow,
  type Camera,
} from "@/components/terminal";
import { Ask } from "@/app/assets/icons/ask";

/**
 * The top of Ask's page: a coding agent's terminal, tilted in 3D, playing one
 * session while a camera swings from side to side: one side as work goes out,
 * the other as answers come back. You ask; the agent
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

/** The session's shots: work goes OUT, answers come IN, and at the end the camera pulls BACK. */
const FLAT: Camera = { rx: 0, ry: 0, rz: 0, zoom: 0.9 };
const OUT: Camera = { rx: 20, ry: -22, rz: 7, zoom: 1.06 };
const IN: Camera = { rx: 18, ry: 20, rz: -6, zoom: 1.1 };
const BACK: Camera = { rx: 14, ry: -12, rz: 4, zoom: 0.94 };
const SWING = "2200ms cubic-bezier(0.3, 0, 0.1, 1)";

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
    camera: OUT,
  },
  { kind: "command", text: START, camera: OUT },
  {
    kind: "output",
    text: `{"tasks": [
  {"id": "k3f9a2", "state": "succeeded",
   "answer": "Checkout calls lookupPrice once per item in src/checkout/total.ts:40, so a 30-item cart makes 30 queries."},
  {"id": "p0q8zz", "state": "running", "activity": "edit src/pricing/lookup.ts"},
  {"id": "m7c1rd", "state": "running", "activity": "grep 'lookupPrice' src/cart"}
]}`,
    camera: IN,
  },
  {
    kind: "agent",
    text: "The first answer is in: one query per item. Waiting on the fix.",
    camera: IN,
  },
  { kind: "command", text: COLLECT, camera: OUT },
  {
    kind: "output",
    text: `{"tasks": [
  {"id": "p0q8zz", "state": "succeeded",
   "answer": "Prices now load in one query. The new test fails before the fix and passes after.",
   "worktree": {"path": "~/.ask/worktrees/checkout-prices", "branch": "ask/checkout-prices"},
   "changes": [
     {"path": "src/checkout/total.ts", "change": "modified"},
     {"path": "src/pricing/lookup.ts", "change": "modified"},
     {"path": "test/checkout/prices.test.ts", "change": "added"}]},
  {"id": "m7c1rd", "state": "succeeded",
   "answer": "Saved carts (src/cart/saved.ts:18) and quick-buy (src/cart/quick.ts:31) make the same per-item lookup."}
]}`,
    camera: IN,
  },
  {
    kind: "agent",
    text: "Fixed on ask/checkout-prices, with a test. Saved carts and quick-buy have the same bug; want me to fix those too?",
    camera: BACK,
  },
];

/** You type at a person's pace; the agent's commands come faster. */
const TYPING_MS: Partial<Record<Line["kind"], number>> = {
  you: 24,
  command: 14,
};
const HOLD_MS: Record<Line["kind"], number> = {
  you: 600,
  agent: 1400,
  command: 1300,
  output: 2600,
};
const END_MS = 5000;

const SCRIPT = LINES.map(({ kind, text }, i) => ({
  text,
  delay: kind in TYPING_MS ? 450 : 0,
  speed: TYPING_MS[kind],
  hold: i === LINES.length - 1 ? END_MS : HOLD_MS[kind],
}));

/** JSON's pieces: a quoted string (a key when a colon follows), or a number or boolean. */
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|\d+)\b/g;

/** Colour JSON by role: keys recede, strings read, numbers and booleans pop. */
function colour(text: string) {
  let last = 0;
  let out = "";
  for (const match of text.matchAll(TOKEN)) {
    const [whole, string, colon, literal] = match;
    out += paint.dim(text.slice(last, match.index));
    if (literal) out += paint.accent(literal);
    else out += (colon ? paint.dim : paint.bright)(string) + (colon ?? "");
    last = match.index + whole.length;
  }
  return out + paint.dim(text.slice(last));
}

/** What each kind of line puts before its text. Output lines up with it. */
const MARK: Record<Line["kind"], string> = {
  you: paint.dim("›"),
  agent: paint.accent("●"),
  command: paint.dim("$"),
  output: " ",
};

/** A line as the terminal receives it, with `text` as much of it as is typed. */
function print({ kind, text: complete }: Line, text: string, columns: number) {
  let body = text;
  if (kind === "you") body = paint.bright(text);
  if (kind === "output") body = colour(text);
  if (kind === "command") {
    const program = complete.indexOf(" ");
    body = paint.bright(text.slice(0, program)) + colour(text.slice(program));
  }
  const lines = fold(body, columns - 2).replaceAll("\n", "\n  ");
  return `${MARK[kind]} ${lines}`;
}

export function Preview() {
  const playback = usePlayback(SCRIPT);
  const { step } = playback;
  const columns = useNarrow() ? NARROW : COLUMNS;
  return (
    <Terminal
      icon={Ask}
      name="Ask"
      tag="Subagents for your agent"
      color="var(--orange)"
      label="A coding agent's terminal: asked why checkout got slow, the agent sends Ask three tasks in one request. Ask returns the first answer while the other two run; a second request collects the fix, made on its own branch, and the other carts' matching bug."
      playback={playback}
      camera={LINES[step].camera}
      move={SWING}
    >
      {LINES.slice(0, step + 1).map((line, n) => {
        const latest = n === step;
        const text = latest ? playback.text : line.text;
        const typing = text !== line.text;
        // Ask prints nothing until it answers, so the cursor waits below.
        const waiting = latest && line.kind === "command" && !typing;
        return (
          <div key={n} data-line>
            <Cells
              output={print(line, text, columns) + (waiting ? "\n" : "")}
              columns={columns}
              cursor={typing || waiting}
            />
          </div>
        );
      })}
    </Terminal>
  );
}
