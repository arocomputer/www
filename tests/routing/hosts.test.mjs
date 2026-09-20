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

test("e hosts canonicalize the home link and preserve its query", async () => {
  for (const host of ["e.aro.computer", "e.localhost"]) {
    await assertRedirect("/e?from=docs", host, "/", "?from=docs");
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

// e hosts drop the internal /e prefix so navigation lands on clean URLs.
test("e hosts canonicalize prefixed paths", async () => {
  for (const host of ["e.aro.computer", "e.localhost"]) {
    await assertRedirect(
      "/e/docs/safety?from=nav",
      host,
      "/docs/safety",
      "?from=nav",
    );
  }
});

// The shared /favicon.ico resolves to each site's own icon on its host.
test("each host serves its own favicon", async () => {
  const product = await request("/favicon.ico", "e.localhost");
  assert.equal(product.statusCode, 200);
  assert.match(product.headers["content-type"], /svg/);

  const apex = await request("/favicon.ico");
  assert.equal(apex.statusCode, 200);
  assert.match(apex.headers["content-type"], /icon/);
});

test("each host serves its own security policy", async () => {
  for (const host of [undefined, "e.localhost"]) {
    const response = await request("/.well-known/security.txt", host);
    assert.equal(response.statusCode, 200, host ?? "apex");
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

test("unknown paths use the current host's missing page", async () => {
  for (const host of [undefined, "e.localhost"]) {
    const response = await request("/definitely-not-a-route", host);
    assert.equal(response.statusCode, 404, host ?? "apex");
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
    await assertRedirect(
      `/docs/${oldSlug}`,
      "e.localhost",
      `/docs/${currentSlug}`,
    );
  }
});

// The legacy safety guide moved to the legal tree; the e host answers
// with the prefixed path and the next request strips it, as the Next site did.
test("the safety guide redirects to its legal page", async () => {
  await assertRedirect("/docs/safety", "e.localhost", "/e/legal/safety");
  await assertRedirect("/e/docs/safety", undefined, "/e/legal/safety");
});

test("a trailing slash redirects to the bare path on both hosts", async () => {
  await assertRedirect("/writings/?page=2", undefined, "/writings", "?page=2");
  await assertRedirect("/docs/", "e.localhost", "/docs");
});
