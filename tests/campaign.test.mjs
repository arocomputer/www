import assert from "node:assert/strict";
import test from "node:test";

process.env.RESEND_API_KEY = "test-sending-key";
process.env.RESEND_CONTACTS_API_KEY = "test-contacts-key";
process.env.CONTACT_FROM = "sender@example.invalid";
process.env.MARKETING_POSTAL_ADDRESS = "Example sender address";
process.env.UNSUBSCRIBE_SECRET = "test-only-unsubscribe-secret";

const { sendCampaign } = await import("../api/email/campaign.ts");
const { prepareMarketingEmail, sendMarketingEmail } =
  await import("../api/email/marketing.ts");
const text = "Update. {{unsubscribe_url}} {{postal_address}}";

test("campaign preview reads subscribed recipients without sending a probe email", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options = {}) => {
    requests.push({ url, method: options.method || "GET" });
    return Response.json({
      data: [
        { email: "reader@example.invalid", unsubscribed: false },
        { email: "opted-out@example.invalid", unsubscribed: true },
        { email: "unknown-consent@example.invalid" },
      ],
    });
  });
  const report = await sendCampaign({ subject: "Update", text, dryRun: true });
  assert.deepEqual(requests, [
    { url: "https://api.resend.com/contacts?limit=100", method: "GET" },
  ]);
  assert.deepEqual(report.recipients, ["reader@example.invalid"]);
  assert.equal(report.sent, 0);
  assert.deepEqual(report.failed, []);
});

test("a campaign reaches contacts beyond the first page of the list", async (t) => {
  const pages = {
    "https://api.resend.com/contacts?limit=100": {
      has_more: true,
      data: [{ id: "one", email: "one@example.invalid", unsubscribed: false }],
    },
    "https://api.resend.com/contacts?limit=100&after=one": {
      has_more: false,
      data: [{ id: "two", email: "two@example.invalid", unsubscribed: false }],
    },
  };
  t.mock.method(globalThis, "fetch", async (url) => Response.json(pages[url]));
  const report = await sendCampaign({ subject: "Update", text, dryRun: true });
  assert.deepEqual(report.recipients, [
    "one@example.invalid",
    "two@example.invalid",
  ]);
});

test("every supplied message body must retain both required placeholders", (t) => {
  t.mock.method(console, "error", () => {});
  const result = prepareMarketingEmail({
    to: "reader@example.invalid",
    subject: "Update",
    text,
    html: "No opt-out",
  });
  assert.deepEqual(result, { ok: false, reason: "missing_unsubscribe" });
});

test("real sending uses the prepared body and signed unsubscribe headers", async (t) => {
  let sent;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://api.resend.com/emails");
    sent = JSON.parse(options.body);
    return Response.json({ id: "test-message" });
  });
  const result = await sendMarketingEmail({
    to: "reader@example.invalid",
    subject: "Update",
    text,
  });
  assert.deepEqual(result, { ok: true, id: "test-message" });
  assert.deepEqual(sent.to, ["reader@example.invalid"]);
  assert.match(sent.text, /https:\/\/aro\.computer\/unsubscribe\?token=/);
  assert.match(
    sent.headers["List-Unsubscribe"],
    /^<https:\/\/api\.aro\.computer\/unsubscribe\?token=v1\./,
  );
  assert.match(sent.text, /Example sender address/);
  assert.equal(
    sent.headers["List-Unsubscribe-Post"],
    "List-Unsubscribe=One-Click",
  );
});

test("a provider rejection logs its status but never the provider's body", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      { message: "reader@example.invalid rejected" },
      { status: 422 },
    ),
  );
  const log = t.mock.method(console, "error", () => {});
  const result = await sendMarketingEmail({
    to: "reader@example.invalid",
    subject: "Update",
    text,
  });
  assert.deepEqual(result, { ok: false, reason: "failed" });
  const logged = log.mock.calls.flatMap((call) => call.arguments).join(" ");
  assert.match(logged, /422/);
  assert.doesNotMatch(logged, /reader@example\.invalid/);
});
