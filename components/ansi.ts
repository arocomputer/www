/**
 * A small terminal emulator: it plays what a program printed, colours and
 * cursor movement included, and gives back the screen as rows of cells, one
 * character each. components/cells.tsx draws them.
 */

/** How a cell looks. A program's exact (24-bit) colour is its product's, so it maps to `accent`. */
export type Style = {
  bold?: boolean;
  dim?: boolean;
  colour?: "accent" | "red" | "green" | "yellow" | "blue" | "bright";
};
export type Cell = { char: string; style: Style };

const COLOURS: Record<number, Style["colour"]> = {
  31: "red",
  32: "green",
  33: "yellow",
  34: "blue",
  97: "bright",
};

// Escape characters are what a terminal reads.
/* eslint-disable no-control-regex */

/** A hyperlink, a control sequence, or one character. */
const PIECE = /\x1b\][^\x07]*\x07|\x1b\[([?\d;]*)([A-Za-z])|[^\x1b]/gu;

/** The style after an SGR sequence, such as "1" for bold or "0" to reset. */
function restyle(style: Style, codes: string): Style {
  const list = codes.split(";").map(Number);
  let next = style;
  for (let i = 0; i < list.length; i++) {
    const code = list[i];
    if (code === 0) next = {};
    else if (code === 1) next = { ...next, bold: true };
    else if (code === 2) next = { ...next, dim: true };
    else if (code === 38) {
      next = { ...next, colour: "accent" };
      i += list[i + 1] === 2 ? 4 : 2;
    } else if (COLOURS[code]) next = { ...next, colour: COLOURS[code] };
  }
  return next;
}

/** The screen once `output` has been printed on a terminal `columns` wide. */
export function play(output: string, columns: number): Cell[][] {
  const rows: Cell[][] = [[]];
  let [x, y] = [0, 0];
  let style: Style = {};
  const row = () => {
    while (rows.length <= y) rows.push([]);
    return rows[y];
  };
  for (const [piece, codes, command] of output.matchAll(PIECE)) {
    const count = Number(codes) || 1;
    if (piece === "\r") x = 0;
    else if (piece === "\n") {
      x = 0;
      y++;
      row();
    } else if (command === "m") style = restyle(style, codes);
    else if (command === "A") y = Math.max(0, y - count);
    else if (command === "B") y += count;
    else if (command === "K") row().splice(x);
    else if (command === "J") {
      row().splice(x);
      rows.splice(y + 1);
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

/** Break lines between words to fit `columns`, as a program does before printing, with later lines indented. */
export function fold(output: string, columns: number, indent = 0): string {
  return output
    .split("\n")
    .map((line) => {
      let width = 0;
      let folded = "";
      for (const word of line.match(/ +|[^ ]+/g) ?? []) {
        const length = Array.from(word.replace(/\x1b\[[\d;]*m/g, "")).length;
        if (width + length > columns && width > indent && word[0] !== " ") {
          folded = folded.trimEnd() + "\n" + " ".repeat(indent);
          width = indent;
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
  accent: sgr("38;2;0;0;0"),
};
