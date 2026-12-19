import type { ReactNode } from "react";
import { play, type Cell, type Style } from "./ansi";
import styles from "./cells.module.css";

/**
 * Characters drawn rather than typed, on a cell 8 wide and 22 tall. Fonts
 * leave gaps between rows; these lines run past the cell's edges, so a tree's
 * branches join. The circles and the prompt keep one size in every font.
 */
const LINE = {
  "│": "M4 -0.5V22.5",
  "├": "M4 -0.5V22.5M4 11H8.5",
  "╰": "M4 -0.5V7a4 4 0 0 0 4 4h.5",
  "›": "M2.5 7.5 6 11l-3.5 3.5",
};
const HALF = "M4 7.6a3.4 3.4 0 0 0 0 6.8Z";
const SPIN = "◐◓◑◒";

function drawing(char: string): ReactNode {
  if (char in LINE) return <path d={LINE[char as keyof typeof LINE]} />;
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

const look = ({ bold, dim, colour }: Style) =>
  [bold && styles.bold, dim && styles.dim, colour && styles[colour]]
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
          {shape ? <svg viewBox="0 0 8 22">{shape}</svg> : char}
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
 * `focus` marks the rows (from, to) a camera should look at.
 */
export function Cells({
  output,
  columns,
  cursor,
  focus,
}: {
  output: string;
  columns: number;
  cursor?: boolean;
  focus?: readonly [number, number];
}) {
  const rows = play(output, columns);
  return (
    <div className={styles.cells}>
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
    </div>
  );
}
