// components/ansi.ts: the terminal that the product pages' sessions play on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { fold, play, paint } from "../components/ansi.ts";

const text = (output, columns = 20) =>
  play(output, columns).map((row) => row.map((cell) => cell.char).join(""));

test("a redraw replaces what it covers and clears the rest", () => {
  assert.deepEqual(text("one\ntwo\x1b[1;6Hsix\x1b[2Gx\x1b[2C!"), [
    "oxe !six",
    "two",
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

test("a diff's exact colours become the page's red and green, background too", () => {
  const [row] = play(
    "\x1b[38;2;255;171;169;48;2;54;29;36m-\x1b[38;2;153;228;177;48;2;20;45;35m+\x1b[39;49mx",
    20,
  );
  assert.deepEqual(
    row.map((cell) => cell.style),
    [{ colour: "red", on: "red" }, { colour: "green", on: "green" }, {}],
  );
});

test("columns and rows can be addressed directly", () => {
  assert.deepEqual(text("one\ntwo\x1b[1;6Hsix\x1b[2Gx\x1b[2C!"), [
    "oxe !six",
    "two",
  ]);
});

test("a full-screen program gives the screen back when it closes", () => {
  assert.deepEqual(text("$ run\x1b[?1049h\x1b[2Jpage\x1b[?1049l!"), ["$ run!"]);
});

test("sequences that draw nothing print nothing", () => {
  assert.deepEqual(
    text(
      "\x1b[?25l\x1b[>4;2m\x1b(Ba\x1b]8;;https://aro.computer\x1b\\b\x1b]8;;\x07",
    ),
    ["ab"],
  );
});

test("a deeper background is a changed word, until the row's own returns", () => {
  const [row] = play(
    "\x1b[38;2;232;232;232;48;2;34;52;43ma\x1b[48;2;55;86;65mb\x1b[48;2;34;52;43mc",
    20,
  );
  assert.deepEqual(
    row.map((cell) => [cell.style.on, cell.style.strong ?? false]),
    [
      ["green", false],
      ["green", true],
      ["green", false],
    ],
  );
});

test("accent text is drawn in the product's colour", () => {
  assert.equal(play(paint.accent("a"), 20)[0][0].style.colour, "accent");
});
