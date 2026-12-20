/** Which samples in a guide become one sample with a language switch. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { pair } from "../app/[product]/docs/samples.ts";

const ts = { code: "a", lang: "ts" };
const go = { code: "b", lang: "go" };
const text = { html: "<p>Then</p>" };

test("a Go sample directly after a TypeScript one joins it", () => {
  assert.deepEqual(pair([text, ts, go, go]), [
    text,
    { samples: { ts: "a", go: "b" } },
    go,
  ]);
});

test("samples with text between them, or in another order, stay apart", () => {
  for (const blocks of [
    [ts, text, go],
    [go, ts],
    [{ code: "c", lang: "sh" }, go],
  ])
    assert.deepEqual(pair(blocks), blocks);
});
