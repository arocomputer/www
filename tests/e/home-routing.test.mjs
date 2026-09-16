import assert from "node:assert/strict";
import test from "node:test";
import { get } from "node:http";

const origin = process.env.E_TEST_ORIGIN || "http://localhost:3000";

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
      req.destroy(new Error("Dev server did not respond")),
    );
  });
}

// Run against the local dev server to exercise host routing through Next's proxy.
test("product hosts canonicalize the home link and preserve its query", async () => {
  for (const host of ["e.intuitum.sh", "e.localhost"]) {
    const response = await request("/e?from=docs", host);
    assert.equal(response.statusCode, 308);
    const destination = new URL(response.headers.location, origin);
    assert.equal(destination.pathname, "/");
    assert.equal(destination.search, "?from=docs");
  }
});

test("preview home keeps its /e route", async () => {
  const response = await request("/e");
  assert.equal(response.statusCode, 200);
  assert.equal(response.headers.location, undefined);
});

// Product hosts drop the internal /e prefix so nav links land on clean URLs.
test("product hosts canonicalize prefixed product paths", async () => {
  for (const host of ["e.intuitum.sh", "e.localhost"]) {
    const response = await request("/e/docs/safety?from=nav", host);
    assert.equal(response.statusCode, 308);
    const destination = new URL(response.headers.location, origin);
    assert.equal(destination.pathname, "/docs/safety");
    assert.equal(destination.search, "?from=nav");
  }
});

// The shared /favicon.ico resolves to each site's own icon on its host.
test("each host serves its own favicon", async () => {
  const product = await request("/favicon.ico", "e.localhost");
  assert.equal(product.statusCode, 200);
  assert.match(product.headers["content-type"], /svg/);

  const preview = await request("/favicon.ico");
  assert.equal(preview.statusCode, 200);
  assert.match(preview.headers["content-type"], /icon/);
});

test("retired guide slugs redirect on preview and product hosts", async () => {
  const aliases = [
    ["customization", "customize"],
    ["prompts", "prompt-templates"],
  ];
  for (const [oldSlug, currentSlug] of aliases) {
    const preview = await request(`/e/docs/${oldSlug}`);
    assert.equal(preview.statusCode, 308);
    assert.equal(
      new URL(preview.headers.location, origin).pathname,
      `/e/docs/${currentSlug}`,
    );

    const product = await request(`/docs/${oldSlug}`, "e.localhost");
    assert.equal(product.statusCode, 308);
    assert.equal(
      new URL(product.headers.location, origin).pathname,
      `/docs/${currentSlug}`,
    );
  }
});
