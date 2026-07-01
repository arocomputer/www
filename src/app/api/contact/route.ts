import { NextResponse } from "next/server";

// Delivers contact-form submissions as email via Resend (https://resend.com).
// Configuration lives entirely in env vars — see .env.example. If the key is
// absent the route fails cleanly with a 503 rather than pretending to send.
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const CONTACT_TO = process.env.CONTACT_TO || "hi@intuitum.xyz";
const CONTACT_FROM = process.env.CONTACT_FROM || "Intuitum <onboarding@resend.dev>";

const REQUIRED = ["firstName", "lastName", "jobTitle", "email", "company"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Collapse to a single line so a value can't be smuggled into the subject header.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real users leave this hidden field empty. Pretend success.
  if (typeof data.company_website === "string" && data.company_website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const fields: Record<string, string> = {};
  for (const key of REQUIRED) {
    const value = data[key];
    if (typeof value !== "string" || !value.trim()) {
      return NextResponse.json(
        { error: "Please complete the required fields." },
        { status: 400 },
      );
    }
    fields[key] = value.trim();
  }
  if (!EMAIL_RE.test(fields.email)) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  const comments =
    typeof data.comments === "string" ? data.comments.trim() : "";

  if (!RESEND_API_KEY) {
    console.error("Contact form: RESEND_API_KEY is not set.");
    return NextResponse.json(
      { error: "Email delivery isn't configured yet." },
      { status: 503 },
    );
  }

  const text = [
    "New contact from intuitum.xyz",
    "",
    `Name:      ${fields.firstName} ${fields.lastName}`,
    `Job title: ${fields.jobTitle}`,
    `Email:     ${fields.email}`,
    `Company:   ${fields.company}`,
    "",
    "Comments:",
    comments || "—",
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM,
      to: [CONTACT_TO],
      reply_to: fields.email,
      subject: oneLine(`Intuitum · ${fields.firstName} ${fields.lastName} — ${fields.company}`),
      text,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Resend error:", res.status, detail);
    return NextResponse.json(
      { error: "Could not send your message. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
