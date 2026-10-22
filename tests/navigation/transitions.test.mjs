import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { visibleProductIndex } from "../../src/lib/galleryPosition.ts";

// Exercise the parser-blocking script shipped by the shared document layout.
const source = readFileSync(
  new URL("../../src/components/PageTransitions.astro", import.meta.url),
  "utf8",
).match(/<script is:inline>([\s\S]*?)<\/script>/)[1];

/** Reveal a document with a controlled image state and native transition handle. */
function reveal(from, to, images = []) {
  const root = { dataset: { productTransition: "enter" } };
  let handler;
  let skipped = false;
  let rejectReady;
  const ready = new Promise((_, reject) => {
    rejectReady = reject;
  });
  runInNewContext(source, {
    URL,
    innerWidth: 1000,
    innerHeight: 800,
    location: new URL(to, "https://aro.computer"),
    window: {
      navigation: {
        activation: { from: { url: `https://aro.computer${from}` } },
      },
    },
    document: {
      addEventListener: () => {},
      documentElement: root,
      querySelectorAll: () => images,
    },
    addEventListener: (name, callback) => {
      if (name === "pagereveal") handler = callback;
    },
  });
  handler({
    viewTransition: {
      ready,
      skipTransition: () => {
        skipped = true;
        rejectReady(new Error("Transition skipped"));
      },
    },
  });
  return { direction: root.dataset.productTransition, skipped };
}

/** Model an image's loaded state and its position relative to the viewport. */
function image(complete, left = 0, naturalWidth = complete ? 768 : 0) {
  return {
    complete,
    naturalWidth,
    getBoundingClientRect: () => ({
      left,
      right: left + 300,
      top: 80,
      bottom: 300,
    }),
  };
}

test("unloaded or failed visible artwork never gets held in a product slide", () => {
  for (const artwork of [image(false), image(true, 0, 0)]) {
    assert.deepEqual(reveal("/products", "/diffuse", [artwork]), {
      direction: undefined,
      skipped: true,
    });
  }
});

test("ready artwork slides in both directions without waiting for offscreen products", () => {
  for (const product of ["ask", "diffuse", "search", "tap", "aft"]) {
    assert.deepEqual(reveal("/products", `/${product}`, [image(true)]), {
      direction: "enter",
      skipped: false,
    });
    assert.deepEqual(
      reveal(`/${product}`, `/products#${product}`, [
        image(true),
        image(false, 1100),
      ]),
      {
        direction: "leave",
        skipped: false,
      },
    );
  }
});

test("unrelated navigation clears a previous product direction after history restoration", () => {
  assert.deepEqual(reveal("/diffuse", "/writings"), {
    direction: undefined,
    skipped: false,
  });
});

/** Run the real click handler with an image whose decoding can be completed by the test. */
function prepareProduct() {
  const handlers = new Map();
  const connection = { saveData: false };
  const visits = [];
  const attributes = new Map();
  let resolveDecode;
  let rejectDecode;
  const preparedImages = [];
  const decoded = new Promise((resolve, reject) => {
    resolveDecode = resolve;
    rejectDecode = reject;
  });
  const link = {
    href: "https://aro.computer/diffuse",
    target: "",
    dataset: {
      navigationSrc: "/diffuse.webp",
      navigationSrcset: "/diffuse-small.webp 768w",
      navigationSizes: "540px",
    },
    hasAttribute: () => false,
    setAttribute: (key, value) => attributes.set(key, value),
    removeAttribute: (key) => attributes.delete(key),
  };
  class Target {
    closest() {
      return link;
    }
  }
  class Banner {
    constructor() {
      preparedImages.push(this);
    }
    decode() {
      return decoded;
    }
    removeAttribute() {
      rejectDecode(new Error("Image cancelled"));
    }
  }
  runInNewContext(source, {
    innerWidth: 1000,
    innerHeight: 800,
    devicePixelRatio: 1,
    URL,
    navigator: { connection },
    HTMLScriptElement: { supports: () => false },
    Image: Banner,
    Element: Target,
    document: {
      addEventListener: (name, handler) => handlers.set(name, handler),
      createElement: () => ({}),
      head: { append() {} },
    },
    addEventListener: (name, handler) => handlers.set(name, handler),
    location: {
      href: "https://aro.computer/products",
      origin: "https://aro.computer",
      pathname: "/products",
      assign: (href) => visits.push(href),
    },
    setTimeout,
    clearTimeout,
  });
  const event = {
    button: 0,
    target: new Target(),
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
  };
  return {
    handlers,
    connection,
    visits,
    attributes,
    event,
    link,
    resolveDecode,
    rejectDecode,
    image: () => preparedImages.at(-1),
  };
}

test("VIEW keeps the current page until the chosen responsive banner is decoded", async () => {
  const state = prepareProduct();
  const completion = state.handlers.get("click")(state.event);
  assert.equal(state.event.defaultPrevented, true);
  assert.equal(state.attributes.get("aria-busy"), "true");
  assert.equal(state.image().srcset, "/diffuse-small.webp 768w");
  assert.equal(state.image().sizes, "540px");
  assert.deepEqual(state.visits, []);
  state.resolveDecode();
  await completion;
  assert.deepEqual(state.visits, ["https://aro.computer/diffuse"]);
  assert.equal(state.attributes.has("aria-busy"), false);
});

test("leaving or changing gallery history cancels a pending navigation", async () => {
  for (const event of ["pagehide", "popstate", "hashchange"]) {
    const state = prepareProduct();
    const completion = state.handlers.get("click")(state.event);
    state.handlers.get(event)();
    state.resolveDecode();
    await completion;
    assert.deepEqual(state.visits, []);
    assert.equal(state.attributes.has("aria-busy"), false);
  }
});

test("home artwork preparation accepts a single source without responsive candidates", async () => {
  const state = prepareProduct();
  state.link.href = "https://aro.computer/";
  state.link.dataset = { navigationSrc: "/painting.webp" };
  const completion = state.handlers.get("click")(state.event);
  assert.deepEqual(state.visits, []);
  assert.equal(state.image().src, "/painting.webp");
  assert.equal(state.image().srcset, "");
  state.resolveDecode();
  await completion;
  assert.deepEqual(state.visits, ["https://aro.computer/"]);
});

test("a failed banner still lets the visitor reach the product", async () => {
  const state = prepareProduct();
  const completion = state.handlers.get("click")(state.event);
  state.rejectDecode(new Error("Offline"));
  await completion;
  assert.deepEqual(state.visits, ["https://aro.computer/diffuse"]);
});

test("modified clicks and new-tab destinations retain native navigation", async () => {
  for (const external of [false, true]) {
    const state = prepareProduct();
    if (external) state.link.target = "_blank";
    else state.event.ctrlKey = true;
    await state.handlers.get("click")(state.event);
    assert.equal(state.event.defaultPrevented, false);
    assert.equal(state.image(), undefined);
    assert.deepEqual(state.visits, []);
  }
});

test("visible-product preparation is reused by VIEW instead of starting another image", async () => {
  const state = prepareProduct();
  state.handlers.get("aro:prepare-navigation")({ detail: state.link });
  const prepared = state.image();
  assert.ok(prepared);
  state.resolveDecode();
  await state.handlers.get("click")(state.event);
  assert.equal(state.image(), prepared);
  assert.deepEqual(state.visits, ["https://aro.computer/diffuse"]);
});

test("data saver prevents speculation but still allows an explicit VIEW", async () => {
  const state = prepareProduct();
  state.connection.saveData = true;
  state.handlers.get("aro:prepare-navigation")({ detail: state.link });
  assert.equal(state.image(), undefined);
  const completion = state.handlers.get("click")(state.event);
  assert.ok(state.image());
  state.resolveDecode();
  await completion;
  assert.deepEqual(state.visits, ["https://aro.computer/diffuse"]);
});

test("gallery selection follows visible cards rather than a stale entry fragment", () => {
  const viewport = { left: 0, right: 1000 };
  assert.equal(
    visibleProductIndex(
      [
        { left: 330, right: 670 },
        { left: 1330, right: 1670 },
      ],
      viewport,
    ),
    0,
  );
  assert.equal(
    visibleProductIndex(
      [
        { left: -500, right: -160 },
        { left: 500, right: 840 },
      ],
      viewport,
    ),
    1,
  );
  // One off-center card still owns the viewport; between cards, choose the nearer one.
  assert.equal(visibleProductIndex([{ left: 800, right: 1140 }], viewport), 0);
  assert.equal(
    visibleProductIndex(
      [
        { left: -140, right: 200 },
        { left: 860, right: 1200 },
      ],
      viewport,
    ),
    0,
  );
});
