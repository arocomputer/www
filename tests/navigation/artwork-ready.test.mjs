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
function gate(
  backgroundReady,
  images = [],
  fontReady = Promise.resolve(),
  cached = false,
) {
  const root = { dataset: {} };
  let ready, timeout;
  runInNewContext(script, {
    background: "/painting.svg",
    innerWidth: 1000,
    innerHeight: 800,
    Image: class {
      complete = cached;
      naturalWidth = cached ? 1024 : 0;
      decode() {
        return backgroundReady;
      }
    },
    document: {
      documentElement: root,
      fonts: { load: () => fontReady, check: () => cached },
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

test("the composed reveal also waits for the wordmark font", async () => {
  let finish;
  const g = gate(
    Promise.resolve(),
    [],
    new Promise((resolve) => {
      finish = resolve;
    }),
  );
  const ready = g.ready();
  await Promise.resolve();
  assert.equal(g.root.dataset.artworkPending, "");
  finish();
  await ready;
  assert.equal(g.root.dataset.artworkPending, undefined);
});

test("a failed wordmark font releases the composition with its fallback", async () => {
  const g = gate(Promise.resolve(), [], Promise.reject(Error("Font failed")));
  await g.ready();
  assert.equal(g.root.dataset.artworkPending, undefined);
});

test("cached refresh releases synchronously before the parser render barrier", () => {
  const g = gate(new Promise(() => {}), [], Promise.resolve(), true);
  g.ready();
  assert.equal(g.root.dataset.artworkPending, undefined);
});

test("a cached background still waits for an uncached visible product", async () => {
  let finish;
  const g = gate(
    Promise.resolve(),
    [
      {
        complete: false,
        naturalWidth: 0,
        getBoundingClientRect: () => ({
          left: 0,
          right: 300,
          top: 100,
          bottom: 400,
        }),
        decode: () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      },
    ],
    Promise.resolve(),
    true,
  );
  const ready = g.ready();
  assert.equal(g.root.dataset.artworkPending, "");
  finish();
  await ready;
  assert.equal(g.root.dataset.artworkPending, undefined);
});
