import assert from "node:assert/strict";
import test from "node:test";
// get.aro.computer, through the Worker's host routing, with a stand-in website.
const { routeRequest } = await import("../../api/hosts.ts");
const site = async () => new Response("site");

/** Where a request to get.localhost lands: its status and Location. */
async function get(path, method = "GET") {
  const response = await routeRequest(
    new Request(`https://get.localhost${path}`, {
      method,
      headers: { host: "get.localhost" },
    }),
    {},
    site,
  );
  return {
    status: response.status,
    location: response.headers.get("location"),
    body: await response.text(),
  };
}

test("installers come from the repository's default branch", async () => {
  assert.equal(
    (await get("/ask/install.sh")).location,
    "https://raw.githubusercontent.com/arocomputer/ask/HEAD/install.sh",
  );
});

test("release files come from the latest release or a named one", async () => {
  const repo = "https://github.com/arocomputer/ask/releases";
  assert.equal((await get("/ask/latest")).location, `${repo}/latest`);
  assert.equal(
    (await get("/ask/checksums.txt")).location,
    `${repo}/latest/download/checksums.txt`,
  );
  assert.equal(
    (await get("/ask/download/v0.1.0/checksums.txt")).location,
    `${repo}/download/v0.1.0/checksums.txt`,
  );
});

test("Diffuse is served the same way from its own repository", async () => {
  assert.equal(
    (await get("/diffuse/install.sh")).location,
    "https://raw.githubusercontent.com/arocomputer/diffuse/HEAD/install.sh",
  );
});

test("Pair is served from its repository, which is also its page", async () => {
  assert.equal(
    (await get("/pair/install.sh")).location,
    "https://raw.githubusercontent.com/arocomputer/pair/HEAD/install.sh",
  );
  assert.equal(
    (await get("/pair")).location,
    "https://github.com/arocomputer/pair",
  );
});

test("unknown products, odd paths and writes are refused, never the site", async () => {
  for (const path of ["/nope/install.sh", "/ask/download/v1/a%2Fb", "/ask/a/b"])
    assert.equal((await get(path)).status, 404, path);
  const put = await get("/ask/install.sh", "PUT");
  assert.equal(put.status, 405);
  assert.notEqual(put.body, "site");
});
