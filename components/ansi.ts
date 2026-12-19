/**
 * A small terminal emulator: it plays what a program printed, colours and
 * cursor movement included, and gives back the screen as rows of cells, one
 * character each. components/cells.tsx draws them.
 */

type Colour = "accent" | "red" | "green" | "yellow" | "blue" | "bright";
/** How a cell looks. `on` is the colour its background is tinted, and `strong` a deeper tint of it. */
export type Style = {
  bold?: boolean;
  dim?: boolean;
  colour?: Colour;
  on?: Colour;
  strong?: boolean;
};
export type Cell = { char: string; style: Style };

const COLOURS: (Colour | undefined)[] = [
  undefined,
  "red",
  "green",
  "yellow",
  "blue",
];

/**
 * An exact (24-bit) colour, as one of the page's own, which suit light and dark.
 * Mostly green or mostly red is a diff's, and grey is plain text; anything else
 * is the product's.
 */
function exact(r: number, g: number, b: number): Colour {
  if (r === g && g === b) return "bright";
  if (g > r && g > b) return "green";
  return r > g && r > b ? "red" : "accent";
}

// Escape characters are what a terminal reads.
/* eslint-disable no-control-regex */

/**
 * An operating-system command such as a link, a control sequence, another
 * escape, or one character.
 */
const PIECE =
  /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[([<=>?]?)([\d;:]*)[ -/]*([@-~])|\x1b[ -/]*[0-~]|[^\x1b]/gu;

/** The style after an SGR sequence, such as "1" for bold or "0" to reset. */
function restyle(style: Style, codes: string): Style {
  const list = codes.split(";").map(Number);
  const next = { ...style };
  for (let i = 0; i < list.length; i++) {
    const code = list[i];
    if (code === 0) {
      for (const key of Object.keys(next)) delete next[key as keyof Style];
    } else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 22) {
      delete next.bold;
      delete next.dim;
    } else if (code === 38 || code === 48) {
      const rgb = list[i + 1] === 2;
      const levels = list.slice(i + 2, i + 5);
      const colour = rgb ? exact(levels[0], levels[1], levels[2]) : "accent";
      if (code === 38) next.colour = colour;
      else {
        next.on = colour;
        // The further from grey, the deeper the tint.
        if (rgb && Math.max(...levels) - Math.min(...levels) > 25)
          next.strong = true;
        else delete next.strong;
      }
      i += rgb ? 4 : 2;
    } else if (code === 39) delete next.colour;
    else if (code === 49) {
      delete next.on;
      delete next.strong;
    } else if (code === 97) next.colour = "bright";
    else if (COLOURS[code - 30]) next.colour = COLOURS[code - 30];
    else if (COLOURS[code - 40]) {
      next.on = COLOURS[code - 40];
      delete next.strong;
    } else if (COLOURS[code - 100]) {
      next.on = COLOURS[code - 100];
      next.strong = true;
    }
  }
  return next;
}

/** The screen once `output` has been printed on a terminal `columns` wide. */
export function play(output: string, columns: number): Cell[][] {
  let rows: Cell[][] = [[]];
  let [x, y] = [0, 0];
  let style: Style = {};
  /** What a full-screen program covered, to put back when it closes. */
  let under: { rows: Cell[][]; x: number; y: number } | undefined;
  const row = () => {
    while (rows.length <= y) rows.push([]);
    return rows[y];
  };
  const blank = (from: number, to: number) => {
    const cells = row();
    for (let n = from; n < Math.min(to, cells.length); n++)
      cells[n] = { char: " ", style: {} };
  };
  for (const [piece, mode, codes, command] of output.matchAll(PIECE)) {
    if (piece === "\r") x = 0;
    else if (piece === "\n") {
      x = 0;
      y++;
      row();
    } else if (mode) {
      if (mode !== "?" || codes !== "1049") continue;
      if (command === "h" && !under) {
        under = { rows, x, y };
        rows = [[]];
        [x, y] = [0, 0];
      } else if (command === "l" && under) {
        ({ rows, x, y } = under);
        under = undefined;
      }
    } else if (command) {
      const [first = 0, second = 0] = codes.split(";").map(Number);
      const count = first || 1;
      if (command === "m") style = restyle(style, codes);
      else if (command === "A") y = Math.max(0, y - count);
      else if (command === "B") y += count;
      else if (command === "C") x = Math.min(columns - 1, x + count);
      else if (command === "D") x = Math.max(0, x - count);
      else if (command === "G") x = Math.min(columns, count) - 1;
      else if (command === "H") {
        y = count - 1;
        x = Math.min(columns, second || 1) - 1;
      } else if (command === "K") {
        if (first === 0) row().splice(x);
        else blank(0, first === 1 ? x + 1 : columns);
      } else if (command === "J") {
        if (first === 0) {
          row().splice(x);
          rows.splice(y + 1);
        } else if (first === 1) {
          blank(0, x + 1);
          for (let n = 0; n < y; n++) rows[n] = [];
        } else rows = [[]];
      }
    } else if (!piece.startsWith("\x1b")) {
      if (x === columns) {
        x = 0;
        y++;
      }
      const cells = row();
      while (cells.length < x) cells.push({ char: " ", style: {} });
      cells[x++] = { char: piece, style };
    }
  }
  return rows;
}

/**
 * Break lines between words to fit `columns`, as a program does before
 * printing. What wraps keeps its line's own indent, plus `indent`.
 */
export function fold(output: string, columns: number, indent = 0): string {
  return output
    .split("\n")
    .map((line) => {
      const plain = line.replace(/\x1b\[[\d;]*m/g, "");
      const hang = indent + plain.length - plain.trimStart().length;
      let width = 0;
      let folded = "";
      for (const word of line.match(/ +|[^ ]+/g) ?? []) {
        const length = Array.from(word.replace(/\x1b\[[\d;]*m/g, "")).length;
        if (width + length > columns && width > hang && word[0] !== " ") {
          folded = folded.trimEnd() + "\n" + " ".repeat(hang);
          width = hang;
        }
        folded += word;
        width += length;
      }
      return folded;
    })
    .join("\n");
}

const sgr = (codes: string) => (text: string) => `\x1b[${codes}m${text}\x1b[0m`;
/** Colour text as a program would, for a session written by hand. */
export const paint = {
  bright: sgr("97"),
  dim: sgr("2"),
  red: sgr("31"),
  green: sgr("32"),
  yellow: sgr("33"),
  accent: sgr("38;5;4"),
};
