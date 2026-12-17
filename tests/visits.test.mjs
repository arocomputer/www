import assert from "node:assert/strict";
import { test } from "node:test";
import { arrived, cameFrom } from "../utils/visits.ts";

test("leaving a run of guides restores the link Ask had on arrival", () => {
  arrived("/");
  arrived("/ask");
  arrived("/ask/docs/what-is-ask");
  arrived("/ask/docs/install");
  assert.equal(cameFrom("/ask"), "/");
  arrived("/ask");
  assert.equal(cameFrom("/ask"), "/");
});

test("going back a level preserves the original parent beyond Home", () => {
  arrived("/");
  arrived("/manifesto");
  arrived("/papers");
  arrived("/papers/when-a-save-is-really-saved");
  assert.equal(cameFrom("/papers"), "/manifesto");
  arrived("/papers");
  assert.equal(cameFrom("/manifesto"), "/");
});

test("Ai guides return through Ai even when the preceding page was Ask", () => {
  arrived("/");
  arrived("/ask");
  arrived("/ai/docs");
  arrived("/ai/docs/what-is-ai");
  arrived("/ai/docs/first-turn");
  assert.equal(cameFrom("/ai"), "/ask");
  assert.equal(cameFrom("/ask"), "/");
});
