"use client";

import { Diffuse } from "@/app/assets/icons/diffuse";
import { fold, paint, play } from "@/components/ansi";
import { Cells } from "@/components/cells";
import { usePlayback } from "@/components/playback";
import { Terminal, useNarrow, type Camera } from "@/components/terminal";
import { header, NARROW, WIDE, type Run } from "./recording";
import styles from "./session.module.css";

/**
 * The top of Diffuse's page: a coding agent's terminal, tilted in 3D as Ask's
 * is. You ask for a feature; the agent writes it and has Diffuse review it
 * before anything is committed. Diffuse finds what the change breaks in
 * another file, the agent fixes the line, and a recheck says it's fixed. What
 * Diffuse prints is its own output (recording.ts), with only the waits
 * shortened; the conversation around it is written here.
 */

const FLAT: Camera = { rx: 0, ry: 0, rz: 0, zoom: 1 };
const TILT: Camera = { rx: 18, ry: -14, rz: 4, zoom: 1.08 };
const CLOSE: Camera = { rx: 16, ry: -8, rz: 2, zoom: 1.02 };
const TURN: Camera = { rx: 16, ry: 12, rz: -3, zoom: 1.08 };
const BACK: Camera = { rx: 12, ry: -16, rz: 5, zoom: 0.94 };

type Step = {
  camera: Camera;
  /** Read down to it over this many ms, rather than going straight there. */
  glide?: number;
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

/** The agent's fix to the line, drawn as Diffuse draws a change, `columns` wide. */
function edit(columns: number) {
  const space = " ".repeat(columns);
  const row = (bar: string, colour: number, code: string, length: number) =>
    `\x1b[${colour};${colour + 10}m${bar} 12\x1b[97m      ${code}${space.slice(length + 10)}\x1b[m`;
  return [
    row("┇", 31, "\x1b[101mvar\x1b[41m found []Note", 16),
    row("▌", 32, "found \x1b[102m:=\x1b[42m []Note\x1b[102m{}\x1b[42m", 17),
  ].join("\n");
}

/**
 * A run of Diffuse, from its first line to its report, its clock ending near
 * `seconds`. The camera then reads down to the `verdict`.
 */
function run(
  { intro, reads, report }: Run,
  seconds: number,
  camera: Camera,
  verdict: string,
): Step[] {
  return [
    ...reads.map((read, n) => ({
      print: (n ? "" : `\n${intro}`) + read,
      from: Math.round((n * seconds) / reads.length),
      look: ["Analyzing", "╰"] as const,
      camera,
      hold: 0,
    })),
    {
      print: report,
      look: ["Extend", verdict],
      camera,
      hold: 1900,
    },
  ];
}

/** The session, around one recording of Diffuse. */
const steps = ({ columns, review, recheck }: typeof WIDE): Step[] => [
  {
    kind: "you",
    text: "Let people search their notes by tag.",
    camera: FLAT,
    hold: 500,
  },
  {
    kind: "agent",
    text: "Tag search is in. I'll have Diffuse review it before I commit.",
    camera: TILT,
    hold: 1400,
  },
  {
    kind: "command",
    text: "diffuse review --working",
    camera: TILT,
    hold: 250,
  },
  ...run(review, 10, TILT, "Changes recommended"),
  { look: ["See ", "Next"], camera: CLOSE, glide: 1800, hold: 4600 },
  {
    kind: "agent",
    text: "It's right: with no matches, search now returns null, and the web client expects a list. Fixing that line.",
    camera: TURN,
    hold: 2000,
  },
  {
    kind: "edit",
    text: `store/search.go\n${edit(columns - 2)}`,
    camera: TURN,
    hold: 1700,
  },
  {
    kind: "command",
    text: "diffuse recheck",
    camera: TURN,
    hold: 250,
  },
  ...run(recheck, 11, TURN, "Finding resolved"),
  {
    look: ["Finding resolved", "Review"],
    camera: CLOSE,
    glide: 1500,
    hold: 3200,
  },
  {
    kind: "agent",
    text: "Fixed, and nothing new came up. Ready to commit.",
    camera: BACK,
    hold: 5000,
  },
];

/** While Diffuse reads, the spinner turns this often, this many times a step. */
const TICK = 110;
const TICKS = 8;

const typed = ({ kind }: Step) => kind === "you" || kind === "command";

const script = (list: Step[]) =>
  list.map((step) => {
    const { text = "", from, kind, hold } = step;
    if (from !== undefined)
      return { text: ".".repeat(TICKS), speed: TICK, hold };
    if (!typed(step)) return { text, hold };
    return { text, delay: kind === "you" ? 600 : 350, speed: 24, hold };
  });

/** The session at each width, with the script that plays it. */
const at = (recording: typeof WIDE) => {
  const list = steps(recording);
  return { columns: recording.columns, steps: list, script: script(list) };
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
  return print + header(text.length, seconds, columns);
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
      label="A coding agent is asked to let people search their notes by tag. It writes the change and runs Diffuse before committing. Diffuse finds that a search with no matches now breaks the web client, because of line 12 of store/search.go. The agent fixes the line, and a recheck reports it fixed, with no new findings."
      playback={playback}
      camera={now.camera}
      glide={now.glide}
    >
      {shown.map((output, n) => {
        const latest = n === shown.length - 1;
        return (
          <div key={n} className={styles.block} data-line>
            <Cells
              output={output}
              columns={session.columns}
              settle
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
