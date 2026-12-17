import assert from "node:assert/strict";
import test from "node:test";
// api.aro.computer's contract and host routing, called directly with no secrets
// set. The website is a stand-in that echoes the path it was asked for.
const { routeRequest } = await import("../../api/hosts.ts");
const site = async (request) =>
  new Response(`site ${new URL(request.url).pathname}`);
const API = "api.localhost";

/** Send one request to the Worker; headers come back as a lowercase-keyed object. */
async function request(
  path,
  host = "aro.computer",
  method = "GET",
  body,
  headers = {},
) {
  const response = await routeRequest(
    new Request(`https://${host}${path}`, {
      method,
      body,
      redirect: "manual",
      headers: { host, ...headers },
    }),
    {},
    site,
  );
  const text = await response.text();
  return {
    statusCode: response.status,
    headers: Object.fromEntries(response.headers),
    text,
  };
}

/** Like `request`, returning the `{ response, body }` pair the assertions read. */
async function page(path, host, method) {
  const response = await request(path, host, method);
  return { response, body: response.text };
}

const BASELINE_HEADERS = {
  "cache-control": "no-store",
  "referrer-policy": "no-referrer",
  "x-robots-tag": "noindex, nofollow",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=63072000",
};

function assertBaselineHeaders(response, label) {
  for (const [name, value] of Object.entries(BASELINE_HEADERS))
    assert.equal(response.headers[name], value, `${label}: ${name}`);
}

test("GET / answers the JSON identity with the live host's headers; HEAD drops the body", async () => {
  const { response, body } = await page("/", API);
  assert.equal(response.statusCode, 200);
  assert.equal(response.headers["content-type"], "application/json");
  assert.equal(body, '{"name":"Aro API"}');
  assertBaselineHeaders(response, "GET /");
  const head = await page("/", API, "HEAD");
  assert.equal(head.response.statusCode, 200);
  assert.equal(head.response.headers["content-type"], "application/json");
  assert.equal(head.body, "");
  assertBaselineHeaders(head.response, "HEAD /");
});

test("robots.txt excludes every crawler, as text, on GET and HEAD", async () => {
  const { response, body } = await page("/robots.txt", API);
  assert.equal(response.statusCode, 200);
  assert.equal(response.headers["content-type"], "text/plain; charset=utf-8");
  assert.equal(body, "User-agent: *\nDisallow: /\n");
  assertBaselineHeaders(response, "GET /robots.txt");
  const head = await page("/robots.txt", API, "HEAD");
  assert.equal(head.response.statusCode, 200);
  assert.equal(head.body, "");
});

test("anything else is a JSON 404 for every method, never a page, asset, or redirect", async () => {
  const paths = [
    "/privacy",
    "/products",
    "/social.png",
    "/_astro/missing.js",
    "/api/unsubscribe",
    "/unsubscribe/",
    "/diffusex",
    "/missing",
  ];
  for (const path of paths) {
    const { response, body } = await page(path, API);
    assert.equal(response.statusCode, 404, path);
    assert.equal(response.headers.location, undefined, path);
    assert.deepEqual(JSON.parse(body), { error: "Not found" });
    assertBaselineHeaders(response, `GET ${path}`);
    for (const method of ["POST", "PUT", "DELETE"]) {
      const response = await request(path, API, method);
      assert.equal(response.statusCode, 404, `${method} ${path}`);
      assert.equal(response.headers["content-type"], "application/json");
    }
    const head = await page(path, API, "HEAD");
    assert.equal(head.response.statusCode, 404, `HEAD ${path}`);
    assert.equal(head.body, "");
  }
  assert.equal((await request("/", API, "POST")).statusCode, 404);
  assert.equal((await request("/robots.txt", API, "POST")).statusCode, 404);
});

test("unsubscribe GET links open the website confirmation", async () => {
  for (const host of ["api.aro.computer", API]) {
    const response = await request("/unsubscribe?token=test-only", host);
    assert.equal(response.statusCode, 307, host);
    assert.equal(
      response.headers.location,
      "https://aro.computer/unsubscribe?token=test-only",
    );
    assertBaselineHeaders(response, `${host} GET /unsubscribe`);
  }
  const head = await page("/unsubscribe?token=test-only", API, "HEAD");
  assert.equal(head.response.statusCode, 307);
  assert.equal(
    head.response.headers.location,
    "https://aro.computer/unsubscribe?token=test-only",
  );
  assert.equal(head.body, "");
});

test("one-click POSTs reach the unsubscribe endpoint directly", async () => {
  const response = await request(
    "/unsubscribe?token=test-only",
    API,
    "POST",
    "List-Unsubscribe=One-Click",
  );
  assert.ok([400, 503].includes(response.statusCode));
  assert.equal(response.headers.location, undefined);
  assertBaselineHeaders(response, "POST /unsubscribe");
  const unsupported = await request("/unsubscribe", API, "DELETE");
  assert.equal(unsupported.statusCode, 405);
  assert.equal(unsupported.headers.allow, "GET, HEAD, POST");
});

test("older emails' one-click links on the website host reach the endpoint, not the site", async () => {
  const response = await request(
    "/api/unsubscribe?token=test-only",
    "aro.computer",
    "POST",
    "List-Unsubscribe=One-Click",
  );
  assert.ok([400, 503].includes(response.statusCode));
  assert.notEqual(response.text, "site /api/unsubscribe");
  assertBaselineHeaders(response, "POST aro.computer/api/unsubscribe");
});

test("the Diffuse hub is mounted under /diffuse with the shared headers", async () => {
  const { response, body } = await page("/diffuse/health", API);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(JSON.parse(body), { status: "ok" });
  assertBaselineHeaders(response, "GET /diffuse/health");
  const head = await page("/diffuse/health", API, "HEAD");
  assert.equal(head.response.statusCode, 200);
  assert.equal(head.body, "");

  const webhook = await request(
    "/diffuse/github/webhook",
    API,
    "POST",
    '{"zen":"Keep it logically awesome."}',
    { "X-GitHub-Event": "ping" },
  );
  assert.ok([401, 503].includes(webhook.statusCode));
  assertBaselineHeaders(webhook, "POST /diffuse/github/webhook");

  const setup = await request("/diffuse/github/setup?code=oauth-code", API);
  assert.equal(setup.statusCode, 302);
  assert.equal(setup.headers.location, "https://diffuse.aro.computer/");
  assertBaselineHeaders(setup, "GET /diffuse/github/setup");
});

test("www redirects to the apex; every other host is the website", async () => {
  const www = await request("/writings?from=old", "www.aro.computer");
  assert.equal(www.statusCode, 308);
  assert.equal(www.headers.location, "https://aro.computer/writings?from=old");
  for (const host of ["aro.computer", "diffuse.aro.computer"]) {
    const site = await request("/privacy", host);
    assert.equal(site.text, "site /privacy", host);
    assert.equal(site.headers["x-content-type-options"], "nosniff", host);
  }
});
