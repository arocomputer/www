"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Ai } from "@/app/assets/icons/ai";
import { Playback, usePlayback } from "@/components/playback";
import { fold, paint } from "@/components/ansi";
import { Cells } from "@/components/cells";
import { useZoom } from "@/components/zoom";
import styles from "./editor.module.css";

const SOURCE = `import { connect } from "@arocomputer/ai"
import { styleText } from "node:util"
import { models } from "./models"

const ai = connect(models.openai)
const chevron = styleText("yellow", "›")
const text = prompt(chevron)
if (!text) process.exit()

const out = process.stdout
out.write(styleText("gray", "  ● "))
await ai.complete({
  messages: [{ role: "user", text }],
  onText: t => out.write(t),
})
console.log()`;

const COMMAND = "bun run chat.ts";
const OPENAI = {
  question:
    'What does ["10", "10", "10"].map(parseInt) return? Explain each value.',
  reply:
    "It returns [10, NaN, 2]. The index becomes the radix. Here 0 implies decimal, 1 is invalid and 2 means binary.",
};
const ANTHROPIC = {
  question: "Two buyers race for seat 42. How can Postgres pick one winner?",
  reply: `UPDATE seats SET buyer_id = $1
WHERE id = 42 AND buyer_id IS NULL
RETURNING id;

Only the winning buyer gets a row back.`,
};

/** Each run starts at a fresh shell prompt and streams an illustrative reply. */
function run({ question, reply }: typeof OPENAI) {
  return [
    { action: "command", text: COMMAND, delay: 260, speed: 39, hold: 240 },
    { action: "question", text: question, delay: 180, speed: 25, hold: 410 },
    { action: "reply", text: reply, delay: 410, speed: 18, hold: 3400 },
  ] as const;
}

const SCRIPT = [
  { action: "open", text: "", hold: 760 },
  { action: "write", text: SOURCE, speed: 14, hold: 500 },
  ...run(OPENAI),
  { action: "select", text: "openai", hold: 850 },
  { action: "replace", text: "anthropic", speed: 70, hold: 680 },
  ...run(ANTHROPIC),
  { action: "finish", text: "", hold: 6000 },
] as const;

/** The terminal's width in characters: as many as fit across a phone. */
const COLUMNS = 47;

const SWITCH = SCRIPT.findIndex((cue) => cue.action === "replace");

function highlight(line: string) {
  return line
    .split(/("[^"]*"?|\b(?:import|from|await|const|if)\b)/)
    .map((token, index) => {
      if (index % 2 === 0) return token;
      return token.startsWith('"') ? (
        <em key={index}>{token}</em>
      ) : (
        <span key={index}>{token}</span>
      );
    });
}

/** Start with an empty file, run it and edit just the provider for the second run. */
export function Editor() {
  const playback = usePlayback(SCRIPT);
  const { stage, step, text, leaving } = playback;
  const zoom = useZoom(stage, playback.toggle);
  const action = SCRIPT[step].action;
  const writing = action === "open" || action === "write";
  const editing = action === "select" || action === "replace";
  const changed = step > SWITCH;
  const command = action === "command";
  const question = action === "question";
  const example = changed ? ANTHROPIC : OPENAI;
  const provider = editing ? text : changed ? "anthropic" : "openai";
  const lines = (writing ? text : SOURCE.replace("openai", provider)).split(
    "\n",
  );
  // What the shell, then the program (SOURCE), have printed so far.
  const output = [
    paint.dim("$ ") + (command ? text : COMMAND),
    !command &&
      paint.yellow("› ") +
        fold(question ? text : example.question, COLUMNS - 2).replaceAll(
          "\n",
          "\n  ",
        ),
    !command &&
      !question &&
      paint.dim("  ● ") +
        fold(action === "reply" ? text : example.reply, COLUMNS - 4).replaceAll(
          "\n",
          "\n    ",
        ),
  ]
    .filter((line) => line !== false)
    .join("\n");
  const typing =
    (command && text !== COMMAND) || (question && text !== example.question);
  const cursor = <i className={styles.cursor} />;
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const el = content.current;
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stage}
      {...zoom.props}
      className={`${styles.stage} ${zoom.props.className}`}
      data-shot={action}
      data-leaving={leaving || undefined}
    >
      <div className={styles.viewport}>
        <div className={styles.window}>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.title}>
              <Ai className={styles.icon} />
              Ai
              <span className={styles.tag}>The building blocks for AI</span>
            </span>
          </div>
          <div
            className={styles.screen}
            style={{ height }}
            role="img"
            aria-label={`A developer runs ${COMMAND} with two providers. OpenAI example. ${OPENAI.question} ${OPENAI.reply} Anthropic example. ${ANTHROPIC.question} ${ANTHROPIC.reply}`}
          >
            <div ref={content}>
              <div className={styles.code}>
                {lines.map((line, i) => (
                  <div key={i}>
                    {editing && line.startsWith("const ai") ? (
                      <>
                        <span>const</span> ai = connect(models.
                        {action === "select" ? (
                          <mark>{provider}</mark>
                        ) : (
                          <>
                            {provider}
                            {cursor}
                          </>
                        )}
                        )
                      </>
                    ) : (
                      highlight(line)
                    )}
                    {writing && i === lines.length - 1 && cursor}
                  </div>
                ))}
              </div>
              {!writing && (
                <div className={styles.terminal}>
                  <Cells output={output} columns={COLUMNS} cursor={typing} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Playback {...playback} zoom={zoom} />
      {zoom.backdrop}
    </div>
  );
}
