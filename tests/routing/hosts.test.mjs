import assert from "node:assert/strict";
import test from "node:test";
import { get } from "node:http";

// Run against the built Worker: `npm run build && node scripts/preview.mjs`.
const origin = process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/** Send explicit Host headers without fetch normalizing them to the connection URL. */
function request(path, host) {
  return new Promise((resolve, reject) => {
    const req = get(
      new URL(path, origin),
      { headers: host ? { host } : {} },
      (response) => {
        response.resume();
        resolve(response);
      },
    );
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** Read one rendered page while preserving the same explicit host behavior. */
function page(path, host) {
  return new Promise((resolve, reject) => {
    const req = get(
      new URL(path, origin),
      { headers: host ? { host } : {} },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ response, body }));
      },
    );
    req.on("error", reject);
    req.setTimeout(10000, () =>
      req.destroy(new Error("Preview server did not respond")),
    );
  });
}

/** Assert a 308 whose Location resolves to the given path and query. */
async function assertRedirect(path, host, pathname, search = "") {
  const response = await request(path, host);
  assert.equal(response.statusCode, 308, `${host ?? "apex"} ${path}`);
  const destination = new URL(response.headers.location, origin);
  assert.equal(destination.pathname, pathname);
  assert.equal(destination.search, search);
}

/** Assert that a host moves to its canonical replacement without losing the URL. */
async function assertHostRedirect(path, host, destination) {
  const response = await request(path, host);
  assert.equal(response.statusCode, 308, `${host} ${path}`);
  assert.equal(response.headers.location, destination);
}

test("the www host redirects to the canonical Aro host", async () => {
  await assertHostRedirect(
    "/legal",
    "www.aro.computer",
    "https://aro.computer/legal",
  );
});

test("e hosts redirect to the apex product path and preserve the query", async () => {
  for (const host of ["e.aro.computer", "e.localhost"]) {
    await assertHostRedirect(
      "/?from=docs",
      host,
      "https://aro.computer/e?from=docs",
    );
    await assertHostRedirect(
      "/e/docs?from=nav",
      host,
      "https://aro.computer/e/docs?from=nav",
    );
  }
});

test("the apex host keeps e's home at /e", async () => {
  const response = await request("/e");
  assert.equal(response.statusCode, 200);
  assert.equal(response.headers.location, undefined);
});

test("the apex host serves Aro at clean paths and hides its internal prefix", async () => {
  for (const path of ["/", "/privacy", "/writings"]) {
    const response = await request(path);
    assert.equal(response.statusCode, 200, path);
  }
  await assertRedirect("/aro?from=internal", undefined, "/", "?from=internal");
  await assertRedirect(
    "/aro/privacy?from=internal",
    undefined,
    "/privacy",
    "?from=internal",
  );
});

test("the Aro product directory links to Aero's canonical domain", async () => {
  const { response, body } = await page("/products");
  assert.equal(response.statusCode, 200);
  assert.match(body, /href="https:\/\/aerobrowser\.app"/);
  assert.doesNotMatch(body, /aero\.aro\.computer/);
});

// The product icon has a distinct public path under /e.
test("the product serves its own icon", async () => {
  const product = await request("/e/icon.svg");
  assert.equal(product.statusCode, 200);
  assert.match(product.headers["content-type"], /svg/);

  const apex = await request("/favicon.ico");
  assert.equal(apex.statusCode, 200);
  assert.match(apex.headers["content-type"], /icon/);
});

test("the apex serves both security policies", async () => {
  for (const path of [
    "/.well-known/security.txt",
    "/e/.well-known/security.txt",
  ]) {
    const response = await request(path);
    assert.equal(response.statusCode, 200, path);
    assert.match(response.headers["content-type"], /text\/plain/);
  }
});

test("Aro public files keep their clean root URLs", async () => {
  for (const path of [
    "/apple-icon.png",
    "/llms.txt",
    "/lockup.svg",
    "/opengraph-image.png",
    "/robots.txt",
  ]) {
    const response = await request(path);
    assert.equal(response.statusCode, 200, path);
  }
});

test("unknown paths use the current site's missing page", async () => {
  for (const path of ["/definitely-not-a-route", "/e/definitely-not-a-route"]) {
    const response = await request(path);
    assert.equal(response.statusCode, 404, path);
  }
});

test("retired guide slugs redirect on the Aro and e hosts", async () => {
  const aliases = [
    ["customization", "customize"],
    ["prompts", "prompt-templates"],
  ];
  for (const [oldSlug, currentSlug] of aliases) {
    await assertRedirect(
      `/e/docs/${oldSlug}`,
      undefined,
      `/e/docs/${currentSlug}`,
    );
  }
});

// The legacy safety guide moved to the legal tree.
test("the safety guide redirects to its legal page", async () => {
  await assertRedirect("/e/docs/safety", undefined, "/e/legal/safety");
});

test("a trailing slash redirects to the bare path on both sites", async () => {
  await assertRedirect("/writings/?page=2", undefined, "/writings", "?page=2");
  await assertRedirect("/e/docs/", undefined, "/e/docs");
});
