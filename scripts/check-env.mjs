/** Report missing build configuration without printing values or failing credential-free previews. */
const GROUPS = [
  {
    title: "Contact form",
    vars: [
      {
        key: "RESEND_API_KEY",
        missing: "/api/contact returns 503 to every visitor",
      },
      {
        key: "CONTACT_FROM",
        missing: "/api/contact returns 503 to every visitor",
      },
      {
        key: "CONTACT_TO",
        optional: true,
        missing: "falls back to contact@intuitum.sh",
      },
    ],
  },
  {
    title: "Anti-abuse",
    vars: [
      {
        key: "UNSUBSCRIBE_SECRET",
        alt: "FORM_TOKEN_SECRET",
        missing: "signed timing check is disabled",
      },
    ],
  },
  {
    title: "Marketing (only needed before a campaign)",
    vars: [
      {
        key: "RESEND_CONTACTS_API_KEY",
        optional: true,
        missing: "falls back to RESEND_API_KEY",
      },
      {
        key: "MARKETING_POSTAL_ADDRESS",
        missing: "campaigns refuse to send (CAN-SPAM)",
      },
      {
        key: "MARKETING_REPLY_TO",
        optional: true,
        missing: "provider omits the reply-to header",
      },
      {
        key: "MARKETING_FROM",
        optional: true,
        missing: "falls back to CONTACT_FROM",
      },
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
      lines.push(`    --    ${v.key}  : ${v.missing}`);
    } else {
      warnings++;
      lines.push(`    WARN  ${v.key}  : ${v.missing}`);
    }
  }
}

lines.push("");
if (warnings > 0) {
  lines.push(
    `  ${warnings} settings are unset. Deploy again after changing environment settings.`,
    "",
  );
}
console.log(lines.join("\n"));
