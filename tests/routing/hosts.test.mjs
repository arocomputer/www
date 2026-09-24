import assert from "node:assert/strict";
import { get } from "node:http";
import test from "node:test";

const origin = process.env.ROUTING_TEST_ORIGIN || "http://localhost:8787";

/** Read the built Worker without following its redirects. */
function page(path, host = "aro.computer") {
  return new Promise((resolve, reject) => {
    const request = get(
      new URL(path, origin),
      { headers: { host } },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => (body += chunk));
        response.on("end", () => resolve({ response, body }));
      },
    );
    request.on("error", reject);
    request.setTimeout(10000, () =>
      request.destroy(new Error("Preview did not respond")),
    );
  });
}

test("Aro keeps its public pages and static assets", async () => {
  for (const path of [
    "/",
    "/privacy",
    "/writings",
    "/products",
    "/unsubscribe",
    "/apple-icon.png",
    "/favicon.ico",
    "/.well-known/security.txt",
    "/llms.txt",
    "/lockup.svg",
    "/opengraph-image.png",
    "/robots.txt",
  ]) {
    const { response } = await page(path);
    assert.equal(response.statusCode, 200, path);
    assert.equal(response.headers["x-content-type-options"], "nosniff");
  }
});

test("the product domain and old preview links redirect to ulo with their queries", async () => {
  for (const [host, path] of [
    ["e.aro.computer", "/docs/install?from=old"],
    ["e.aro.computer", "/e/docs/install?from=old"],
    ["aro.computer", "/e/docs/install?from=old"],
  ]) {
    const { response } = await page(path, host);
    assert.equal(response.statusCode, 308);
    assert.equal(
      response.headers.location,
      "https://ulo.sh/docs/install?from=old",
    );
  }
});

test("Aro canonical redirects and retired writing links survive the split", async () => {
  for (const [path, destination] of [
    ["/aro?from=internal", "/?from=internal"],
    ["/aro/privacy", "/privacy"],
    ["/writings/?page=2", "/writings?page=2"],
    ["/blog", "/writings"],
    ["/blog/example", "/writings/example"],
  ]) {
    const { response } = await page(path);
    assert.equal(response.statusCode, 308);
    assert.equal(response.headers.location, destination);
  }
  const { response } = await page("/legal", "www.aro.computer");
  assert.equal(response.headers.location, "https://aro.computer/legal");
});

test("the product directory uses canonical destinations", async () => {
  const { body } = await page("/products");
  assert.match(body, /href="https:\/\/ulo\.sh"/);
  assert.match(body, /href="https:\/\/aerobrowser\.app"/);
  assert.doesNotMatch(body, /e\.aro\.computer/);
});

test("missing pages keep a 404", async () => {
  const { response } = await page("/definitely-not-a-route");
  assert.equal(response.statusCode, 404);
});
