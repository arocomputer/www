"use client";

import { Diffuse } from "@/app/assets/icons/diffuse";
import { fold, paint, play } from "@/components/ansi";
import { Cells } from "@/components/cells";
import { usePlayback } from "@/components/playback";
import {
  NARROW,
  Terminal,
  useNarrow,
  type Camera,
} from "@/components/terminal";
import { header, RECHECK, REVIEW, squeeze, type Run } from "./recording";
import styles from "./session.module.css";

/**
 * The top of Diffuse's page: a coding agent's terminal, tilted in 3D as Ask's
 * is. You ask for a feature; the agent writes it and has Diffuse review it
 * before anything is committed. Diffuse finds what the change breaks in
 * another file, the agent fixes the line, and a recheck says it's fixed. What
 * Diffuse prints is its own output (recording.ts), with only the waits
 * shortened; the conversation around it is written here.
 */

/** As wide as the recordings on a laptop; a phone gets `NARROW`. */
const WIDE = 64;

const FLAT: Camera = { rx: 0, ry: 0, rz: 0, zoom: 1 };
const TILT: Camera = { rx: 18, ry: -14, rz: 4, zoom: 1.08 };
const CLOSE: Camera = { rx: 16, ry: -8, rz: 2, zoom: 1.02 };
const TURN: Camera = { rx: 16, ry: 12, rz: -3, zoom: 1.08 };
const BACK: Camera = { rx: 12, ry: -16, rz: 5, zoom: 0.94 };

type Step = {
  camera: Camera;
  hold: number;
  /** Starts a new block. The steps after it without one print into the same block. */
  kind?: "you" | "agent" | "command" | "edit";
  /** What the block says: typed if you or a command say it, otherwise shown at once. */
  text?: string;
  /** Diffuse's output. */
  print?: string;
  /** Turn the spinner after printing, its clock starting at this many seconds. */
  from?: number;
  /** The rows holding these words, for the camera to look at. Without it, the whole block. */
  look?: readonly [from: string, to: string];
};

/** A run of Diffuse, from its first line to its report, its clock ending near `seconds`. */
function run(
  { intro, reads, report, narrow }: Run,
  seconds: number,
  camera: Camera,
  columns: number,
): Step[] {
  return [
    ...reads.map((read, n) => ({
      print:
        (n ? "" : `\n${intro}`) + (columns === WIDE ? read : squeeze(read)),
      from: Math.round((n * seconds) / reads.length),
      look: ["Analyzing", "╰"] as const,
      camera,
      hold: 0,
    })),
    {
      print: columns === WIDE ? report : narrow,
      look: ["Extend", "web client"],
      camera,
      hold: 1500,
    },
  ];
}

/** The session in a terminal `columns` wide. */
const steps = (columns: number): Step[] => [
  {
    kind: "you",
    text: "Let people search their notes by tag.",
    camera: FLAT,
    hold: 700,
  },
  {
    kind: "agent",
    text: "Tag search is in. I'll have Diffuse review it before I commit.",
    camera: TILT,
    hold: 1800,
  },
  {
    kind: "command",
    text: "diffuse review --working",
    camera: TILT,
    hold: 400,
  },
  ...run(REVIEW, 12, TILT, columns),
  { look: ["● P1", "14 │"], camera: CLOSE, hold: 6000 },
  {
    kind: "agent",
    text: "It's right: with no matches, search now returns null, and the web client expects a list. Fixing that line.",
    camera: TURN,
    hold: 2600,
  },
  {
    kind: "edit",
    text: [
      "store/search.go",
      paint.red("14 - var found []Note"),
      paint.green("14 + found := []Note{}"),
    ].join("\n"),
    camera: TURN,
    hold: 2400,
  },
  {
    kind: "command",
    text: "diffuse review --working --recheck 020abf15c7de51ed",
    camera: TURN,
    hold: 400,
  },
  ...run(RECHECK, 11, TURN, columns),
  { look: ["No findings", "notes.map"], camera: CLOSE, hold: 4200 },
  {
    kind: "agent",
    text: "Fixed, and nothing new came up. Ready to commit.",
    camera: BACK,
    hold: 5000,
  },
];

/** While Diffuse reads, the spinner turns this often, this many times a step. */
const TICK = 110;
const TICKS = 16;

const typed = ({ kind }: Step) => kind === "you" || kind === "command";

const script = (list: Step[]) =>
  list.map((step) => {
    const { text = "", from, hold } = step;
    if (from !== undefined)
      return { text: ".".repeat(TICKS), speed: TICK, hold };
    return { text, speed: typed(step) ? 30 : 0, hold };
  });

/** The session at each width, with the script that plays it. */
const at = (columns: number) => {
  const list = steps(columns);
  return { columns, steps: list, script: script(list) };
};
const SESSION = { wide: at(WIDE), narrow: at(NARROW) };
type Session = typeof SESSION.wide;

/** What each kind of block puts before its text. */
const MARK = {
  you: paint.accent("›"),
  agent: paint.accent("●"),
  command: paint.dim("$"),
  edit: " ",
};

/** What a step prints, of which `text` has been typed, or ticked by the spinner. */
function print(
  { kind, print = "", from }: Step,
  text: string,
  columns: number,
) {
  if (kind) {
    const body = kind === "edit" ? text : paint.bright(text);
    return `${MARK[kind]} ${fold(body, columns - 2).replaceAll("\n", "\n  ")}`;
  }
  if (from === undefined) return print;
  const seconds = from + Math.floor((text.length * TICK) / 500);
  const line = header(text.length, seconds);
  return print + (columns === WIDE ? line : squeeze(line));
}

/** Everything printed up to `step`, in blocks. */
function blocks({ steps, columns }: Session, step: number, text: string) {
  const list: string[] = [];
  steps.slice(0, step + 1).forEach((at, n) => {
    const output = print(at, n === step ? text : (at.text ?? ""), columns);
    if (at.kind) list.push(output);
    else list[list.length - 1] += output;
  });
  return list;
}

/** The rows of a block that hold the words a step looks at. */
function rows(
  output: string,
  [from, to]: NonNullable<Step["look"]>,
  columns: number,
) {
  const lines = play(output, columns).map((row) =>
    row.map((cell) => cell.char).join(""),
  );
  const first = lines.findIndex((line) => line.includes(from));
  const last = lines.findIndex((line, n) => n >= first && line.includes(to));
  return [first, last] as const;
}

export function Session() {
  const session = useNarrow() ? SESSION.narrow : SESSION.wide;
  const playback = usePlayback(session.script);
  const { step, text } = playback;
  const now = session.steps[step];
  const shown = blocks(session, step, text);
  return (
    <Terminal
      icon={Diffuse}
      name="Diffuse"
      tag="A code reviewer you run yourself"
      color="var(--blue)"
      text="light-dark(var(--blue), color-mix(in oklab, var(--blue), #fff 50%))"
      label="A coding agent is asked to let people search their notes by tag. It writes the change and runs Diffuse before committing. Diffuse finds that a search with no matches now breaks the web client, because of line 14 of store/search.go. The agent fixes the line, and a recheck reports it fixed, with no new findings."
      playback={playback}
      camera={now.camera}
    >
      {shown.map((output, n) => {
        const latest = n === shown.length - 1;
        return (
          <div key={n} className={styles.block} data-line>
            <Cells
              output={output}
              columns={session.columns}
              cursor={latest && typed(now) && text !== now.text}
              focus={
                latest && now.look
                  ? rows(output, now.look, session.columns)
                  : undefined
              }
            />
          </div>
        );
      })}
    </Terminal>
  );
}
