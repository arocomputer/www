import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

const script = readFileSync(
  new URL("../../src/sites/aro/components/ArtworkReady.astro", import.meta.url),
  "utf8",
).match(
  /<script is:inline define:vars=\{\{ background \}\}>([\s\S]*?)<\/script>/,
)[1];

/** Run the shipped reveal gate with controlled image completion and a manual deadline. */
function gate(backgroundReady, images = []) {
  const root = { dataset: {} };
  let ready, timeout;
  runInNewContext(script, {
    background: "/painting.svg",
    innerWidth: 1000,
    innerHeight: 800,
    Image: class {
      decode() {
        return backgroundReady;
      }
    },
    document: {
      documentElement: root,
      querySelectorAll: () => images,
      addEventListener: (_, callback) => {
        ready = callback;
      },
    },
    addEventListener() {},
    setTimeout: (callback) => {
      timeout = callback;
      return 1;
    },
    clearTimeout() {},
  });
  return { root, ready: () => ready(), timeout: () => timeout() };
}

test("cold reveal waits for artwork decoding, not just document readiness", async () => {
  let decode;
  const g = gate(
    new Promise((resolve) => {
      decode = resolve;
    }),
  );
  const ready = g.ready();
  assert.equal(g.root.dataset.artworkPending, "");
  decode();
  await ready;
  assert.equal(g.root.dataset.artworkPending, undefined);
});

test("offscreen images do not hold the initial page", async () => {
  const g = gate(Promise.resolve(), [
    {
      getBoundingClientRect: () => ({
        left: 2000,
        right: 2300,
        top: 0,
        bottom: 300,
      }),
      decode: () => {
        throw Error("Offscreen artwork must not block reveal");
      },
    },
  ]);
  await g.ready();
  assert.equal(g.root.dataset.artworkPending, undefined);
});

test("failed and stalled artwork cannot permanently hide content", async () => {
  const failed = gate(Promise.reject(Error("Image failed")));
  await failed.ready();
  assert.equal(failed.root.dataset.artworkPending, undefined);
  const stalled = gate(new Promise(() => {}));
  stalled.timeout();
  assert.equal(stalled.root.dataset.artworkPending, undefined);
});
