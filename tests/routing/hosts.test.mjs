import assert from "node:assert/strict";
import test from "node:test";
import { get } from "node:http";

// Run against the built Worker: `npm run build && node scripts/preview.mjs`.
const origin = process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";
const E = "e.localhost";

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

/** Assert a 308 whose Location resolves to the given path, query, and section. */
async function assertRedirect(path, host, pathname, search = "", hash = "") {
  const response = await request(path, host);
  assert.equal(response.statusCode, 308, `${host ?? "apex"} ${path}`);
  const destination = new URL(response.headers.location, origin);
  assert.equal(destination.pathname, pathname);
  assert.equal(destination.search, search);
  assert.equal(destination.hash, hash);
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

test("the apex moves e's old /e paths to its host with the query", async () => {
  await assertHostRedirect(
    "/e?from=docs",
    "aro.computer",
    "https://e.aro.computer/?from=docs",
  );
  await assertHostRedirect(
    "/e/docs/models?from=nav",
    "aro.computer",
    "https://e.aro.computer/docs/models?from=nav",
  );
});

test("a local apex preview moves /e to the local e host", async () => {
  const response = await request("/e/docs");
  assert.equal(response.statusCode, 308);
  const destination = new URL(response.headers.location);
  assert.equal(destination.hostname, "e.localhost");
  assert.equal(destination.port, new URL(origin).port);
  assert.equal(destination.pathname, "/docs");
});

test("the e host serves e at clean paths and hides its internal prefix", async () => {
  for (const path of ["/", "/docs", "/docs/models"]) {
    const response = await request(path, E);
    assert.equal(response.statusCode, 200, path);
  }
  await assertRedirect("/e/docs?from=internal", E, "/docs", "?from=internal");
  await assertRedirect("/e", E, "/");
});

test("the apex host serves Aro at clean paths and hides its internal prefix", async () => {
  for (const path of ["/", "/products", "/writings", "/privacy"]) {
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

test("the Aro product directory lists current products, not archived Aero", async () => {
  const { response, body } = await page("/products");
  assert.equal(response.statusCode, 200);
  assert.match(body, /href="https:\/\/e\.aro\.computer"/);
  assert.match(body, /href="https:\/\/github\.com\/arocomputer\/diffuse"/);
  assert.match(body, /href="https:\/\/wovetui\.com"/);
  assert.doesNotMatch(body, /\bAero\b|aerobrowser\.app/i);
});

test("each site serves its own icon", async () => {
  const product = await request("/icon.svg", E);
  assert.equal(product.statusCode, 200);
  assert.match(product.headers["content-type"], /svg/);

  const apex = await request("/favicon.ico");
  assert.equal(apex.statusCode, 200);
  assert.match(apex.headers["content-type"], /icon/);
});

test("each site serves its own security policy", async () => {
  for (const host of [undefined, E]) {
    const { response, body } = await page("/.well-known/security.txt", host);
    assert.equal(response.statusCode, 200, host);
    assert.match(response.headers["content-type"], /text\/plain/);
    assert.match(body, host ? /e\.aro\.computer/ : /\/\/aro\.computer/);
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
  for (const host of [undefined, E]) {
    const { response, body } = await page("/definitely-not-a-route", host);
    assert.equal(response.statusCode, 404, host);
    assert.equal(body.includes("e-missing"), host === E, host);
  }
});

test("retired guide slugs redirect on the e host", async () => {
  const aliases = [
    ["customization", "customize"],
    ["prompts", "prompt-templates"],
  ];
  for (const [oldSlug, currentSlug] of aliases) {
    await assertRedirect(`/docs/${oldSlug}`, E, `/docs/${currentSlug}`);
  }
});

test("legacy safety links lead to the maintained product sandboxing guide", async () => {
  for (const path of ["/docs/safety", "/legal/safety"]) {
    await assertRedirect(
      `${path}?from=old`,
      E,
      "/docs/sandboxing",
      "?from=old",
    );
  }
  assert.equal((await request("/docs/sandboxing", E)).statusCode, 200);
});

test("the old software-license page leads to the license distributed with e", async () => {
  await assertHostRedirect(
    "/legal/license?from=old",
    "e.aro.computer",
    "https://github.com/arocomputer/e/blob/main/LICENSE?from=old",
  );
});

test("the retired e contact page redirects home", async () => {
  await assertRedirect("/contact", E, "/");
});

test("all retired policy URLs lead to existing sections of the single Privacy page", async () => {
  const { response, body } = await page("/privacy");
  assert.equal(response.statusCode, 200);
  const eRoutes = [
    ["/privacy", ""],
    ["/legal", ""],
    ["/legal/privacy", "privacy-policy"],
    ["/legal/terms", ""],
    ["/legal/report-vulnerability", "security"],
  ];
  const aroRoutes = [
    ["/legal", ""],
    ["/terms", ""],
    ["/acceptable-use", ""],
    ["/security", "security"],
    ["/report-vulnerability", "security"],
    ["/subprocessors", "sharing"],
    ["/dpa", ""],
  ];
  for (const [path, anchor] of eRoutes) {
    const hash = anchor ? `#${anchor}` : "";
    await assertHostRedirect(
      `${path}?from=old`,
      "e.aro.computer",
      `https://aro.computer/privacy?from=old${hash}`,
    );
    if (anchor) assert.ok(body.includes(`id="${anchor}"`), anchor);
  }
  for (const [path, anchor] of aroRoutes) {
    const hash = anchor ? `#${anchor}` : "";
    await assertRedirect(
      `${path}?from=old`,
      undefined,
      "/privacy",
      "?from=old",
      hash,
    );
    if (anchor) assert.ok(body.includes(`id="${anchor}"`), anchor);
  }
});

test("e policy redirects stay on the local Aro host in preview", async () => {
  const response = await request(
    "/legal/privacy?from=preview",
    `${E}:${new URL(origin).port}`,
  );
  assert.equal(response.statusCode, 308);
  const target = new URL(response.headers.location);
  assert.equal(target.hostname, "localhost");
  assert.equal(target.port, new URL(origin).port);
  assert.equal(target.pathname, "/privacy");
  assert.equal(target.search, "?from=preview");
  assert.equal(target.hash, "#privacy-policy");
});

test("a trailing slash redirects to the bare path on both sites", async () => {
  await assertRedirect("/writings/?page=2", undefined, "/writings", "?page=2");
  await assertRedirect("/docs/", E, "/docs");
});
