import assert from "node:assert/strict";
import test from "node:test";
// Go import paths on aro.computer, through the Worker's host routing, with a stand-in website.
const { routeRequest } = await import("../../api/hosts.ts");
const site = async () => new Response("site");

/** What a request to aro.computer answers with. */
async function body(path, host = "aro.computer") {
  const response = await routeRequest(
    new Request(`https://${host}${path}`, { headers: { host } }),
    {},
    site,
  );
  return response.text();
}

const TAG =
  '<meta name="go-import" content="aro.computer/ai git https://github.com/arocomputer/ai go">';

test("the go command finds Ai's module at its path and every package below it", async () => {
  assert.ok((await body("/ai?go-get=1")).includes(TAG));
  assert.ok((await body("/ai/chatgpt?go-get=1")).includes(TAG));
});

test("a browser, another path and another host get the website", async () => {
  assert.equal(await body("/ai"), "site");
  assert.equal(await body("/aid?go-get=1"), "site");
  assert.equal(await body("/ask?go-get=1"), "site");
  assert.equal(await body("/ai?go-get=1", "localhost"), "site");
});
