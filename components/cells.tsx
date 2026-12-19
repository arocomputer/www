import { memo, type ReactNode } from "react";
import { play, type Cell, type Style } from "./ansi";
import styles from "./cells.module.css";

/** A cell's size in the units shapes are drawn in. */
const WIDE = 8;
const TALL = 22;

/**
 * Lines that join their neighbours, as strokes from a point in the cell. They
 * run a little past its edges, so there's never a gap between two cells.
 */
const LINES: Record<string, [x: number, y: number, path: string][]> = {
  "│": [[4, -0.5, "v23"]],
  "─": [[-0.5, 11, "h9"]],
  "├": [
    [4, -0.5, "v23"],
    [4, 11, "h4.5"],
  ],
  "╰": [[4, -0.5, "v7.5a4 4 0 0 0 4 4h.5"]],
};

/** Characters drawn rather than typed, so they keep one size in every font. */
const MARKS: Record<string, string> = {
  "›": "M2.5 7.5 6 11l-3.5 3.5",
  "✓": "M.8 11.4 3 13.8 7.2 8.2",
};
/** The bars beside a diff's lines: solid for added, striped for removed. */
const BARS: Record<string, string | undefined> = { "▌": undefined, "┇": "1.1" };
const HALF = "M4 7.6a3.4 3.4 0 0 0 0 6.8Z";
const SPIN = "◐◓◑◒";

function drawing(char: string): ReactNode {
  if (char in MARKS) return <path d={MARKS[char]} />;
  if (char in BARS)
    return (
      <path className={styles.bar} d="M1.5 0V22" strokeDasharray={BARS[char]} />
    );
  if (char === "●")
    return <circle className={styles.solid} cx="4" cy="11" r="3.4" />;
  const turn = SPIN.indexOf(char);
  if (turn < 0) return null;
  return (
    <g transform={`rotate(${turn * 90} 4 11)`}>
      <circle cx="4" cy="11" r="3.4" />
      <path className={styles.solid} d={HALF} />
    </g>
  );
}

/**
 * Every line on the screen, as one path for each style. Drawn cell by cell,
 * the edges of two strokes would blend twice where they meet and show a dot at
 * each join; within one path an overlap is painted once.
 */
function Lines({ rows }: { rows: Cell[][] }) {
  const paths = new Map<string | undefined, string>();
  rows.forEach((row, y) =>
    row.forEach(({ char, style }, x) => {
      for (const [dx, dy, path] of LINES[char] ?? []) {
        const at = `M${x * WIDE + dx} ${y * TALL + dy}${path}`;
        paths.set(look(style), (paths.get(look(style)) ?? "") + at);
      }
    }),
  );
  if (!paths.size) return null;
  const columns = Math.max(...rows.map((row) => row.length));
  return (
    <svg
      className={styles.lines}
      style={{ width: `${columns}ch`, height: `${rows.length}lh` }}
      viewBox={`0 0 ${columns * WIDE} ${rows.length * TALL}`}
      preserveAspectRatio="none"
    >
      {[...paths].map(([style, d]) => (
        <path key={style ?? ""} className={style} d={d} />
      ))}
    </svg>
  );
}

const look = ({ bold, dim, colour, on, strong }: Style) =>
  [
    bold && styles.bold,
    dim && styles.dim,
    colour && styles[colour],
    on && styles.on,
    on && styles[`on-${on}`],
    on && strong && styles.strong,
  ]
    .filter(Boolean)
    .join(" ") || undefined;

/** One row: plain letters in runs of one style, everything else in a cell of its own, so the columns hold in any font. */
function runs(row: Cell[]) {
  const parts: ReactNode[] = [];
  for (let start = 0; start < row.length;) {
    const { char, style } = row[start];
    let end = start + 1;
    if (char >= " " && char <= "~") {
      while (
        end < row.length &&
        row[end].style === style &&
        row[end].char >= " " &&
        row[end].char <= "~"
      )
        end++;
      const text = row.slice(start, end).map((cell) => cell.char);
      parts.push(
        <span key={start} className={look(style)}>
          {text.join("")}
        </span>,
      );
    } else {
      const shape = drawing(char);
      parts.push(
        <span key={start} className={`${styles.cell} ${look(style) ?? ""}`}>
          {shape ? (
            <svg viewBox={`0 0 ${WIDE} ${TALL}`}>{shape}</svg>
          ) : char in LINES ? null : (
            char
          )}
        </span>,
      );
    }
    start = end;
  }
  return parts;
}

/**
 * A program's output drawn as a terminal draws it: every character in its own
 * cell, every row the same height. It takes its size from the font and
 * line height around it. `cursor` shows a block after the last character;
 * `focus` marks the rows (from, to) a camera should look at. With `settle`, rows
 * after the first fade in as they're printed. It's memoized, so
 * while one block of a session prints, the finished ones aren't drawn again.
 */
export const Cells = memo(function Cells({
  output,
  columns,
  cursor,
  focus,
  settle,
}: {
  output: string;
  columns: number;
  cursor?: boolean;
  focus?: readonly [number, number];
  settle?: boolean;
}) {
  const rows = play(output, columns);
  return (
    <div className={styles.cells} data-settle={settle || undefined}>
      {rows.map((row, n) => (
        <div
          key={n}
          className={styles.row}
          data-focus={(focus && n >= focus[0] && n <= focus[1]) || undefined}
        >
          {runs(row)}
          {cursor && n === rows.length - 1 && <i className={styles.cursor} />}
        </div>
      ))}
      <Lines rows={rows} />
    </div>
  );
});
