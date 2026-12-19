// components/ansi.ts: the terminal that the product pages' sessions play on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fold, play } from "../components/ansi.ts";

const text = (output, columns = 20) =>
  play(output, columns).map((row) => row.map((cell) => cell.char).join(""));

test("a redraw replaces what it covers and clears the rest", () => {
  assert.deepEqual(text("one\ntwo\nthree\x1b[2A\rnew\x1b[K\nlast\x1b[J"), [
    "new",
    "last",
  ]);
});

test("a character past the last column starts the next row", () => {
  assert.deepEqual(text("abcdef", 4), ["abcd", "ef"]);
});

test("styles last until reset, and an exact colour is the product's", () => {
  const [row] = play("\x1b[1ma\x1b[38;2;52;102;216mb\x1b[mc", 20);
  assert.deepEqual(
    row.map((cell) => cell.style),
    [{ bold: true }, { bold: true, colour: "accent" }, {}],
  );
});

test("folding breaks between words, and colours take no room", () => {
  assert.equal(
    fold("\x1b[2mone two\x1b[0m three", 8, 2),
    "\x1b[2mone two\x1b[0m\n  three",
  );
});
