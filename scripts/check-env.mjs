// Prints which runtime config actually reached the build.
//
// Env vars on Vercel are baked in at build time, so a variable added *after* a
// build starts is simply absent until the next deploy. Everything that reads
// them fails open by design — the timing check skips, marketing refuses, the
// contact form 503s — which is correct behaviour and completely silent.
//
// That has now bitten this project twice: RESEND_API_KEY was missing for weeks
// (the contact form returned 503 to every visitor and nothing surfaced it), and
// UNSUBSCRIBE_SECRET went missing immediately after a rotation because the
// redeploy raced the env change.
//
// So: print the state into the build log, where it is visible on every deploy.
// Never fails the build — preview deployments legitimately lack production
// secrets, and a broken build is a worse outcome than a missing optional layer.

const GROUPS = [
  {
    title: "Contact form",
    vars: [
      { key: "RESEND_API_KEY", missing: "/api/contact returns 503 to every visitor" },
      { key: "CONTACT_FROM", missing: "/api/contact returns 503 to every visitor" },
      { key: "CONTACT_TO", optional: true, missing: "falls back to hi@intuitum.xyz" },
    ],
  },
  {
    title: "Anti-abuse",
    vars: [
      {
        key: "UNSUBSCRIBE_SECRET",
        alt: "FORM_TOKEN_SECRET",
        missing: "timing check DISABLED — direct-POST bots are not blocked",
      },
    ],
  },
  {
    title: "Marketing (only needed before a campaign)",
    vars: [
      { key: "RESEND_CONTACTS_API_KEY", optional: true, missing: "falls back to RESEND_API_KEY" },
      { key: "MARKETING_POSTAL_ADDRESS", missing: "campaigns refuse to send (CAN-SPAM)" },
      { key: "MARKETING_REPLY_TO", optional: true, missing: "replies to marketing bounce" },
      { key: "MARKETING_FROM", optional: true, missing: "falls back to CONTACT_FROM" },
    ],
  },
];

const set = (k) => Boolean(process.env[k]?.trim());

let warnings = 0;
const lines = ["", "  Runtime config reaching this build:"];

for (const group of GROUPS) {
  lines.push(`\n  ${group.title}`);
  for (const v of group.vars) {
    const present = set(v.key) || (v.alt ? set(v.alt) : false);
    const via = !set(v.key) && v.alt && set(v.alt) ? ` (via ${v.alt})` : "";
    if (present) {
      lines.push(`    ok    ${v.key}${via}`);
    } else if (v.optional) {
      lines.push(`    --    ${v.key}  — ${v.missing}`);
    } else {
      warnings++;
      lines.push(`    WARN  ${v.key}  — ${v.missing}`);
    }
  }
}

lines.push("");
if (warnings > 0) {
  lines.push(
    `  ${warnings} unset. If you just added them in the dashboard, the value only`,
    "  reaches the runtime on the NEXT build — redeploy after changing env vars.",
    "",
  );
}
console.log(lines.join("\n"));
