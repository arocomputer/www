import { NextResponse } from "next/server";

// Delivers contact-form submissions as email via Resend (https://resend.com).
// Configuration lives entirely in env vars — see .env.example. If the key is
// absent the route fails cleanly with a 503 rather than pretending to send.
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const CONTACT_TO = process.env.CONTACT_TO || "hi@intuitum.xyz";
// No fallback: a missing CONTACT_FROM must 503 like a missing key, not
// silently send from Resend's sandbox domain (which masks misconfiguration).
const CONTACT_FROM = process.env.CONTACT_FROM;

const REQUIRED = ["firstName", "lastName", "jobTitle", "email", "company"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Keep submissions at human scale — each POST triggers an email, so without
// caps anyone can relay megabytes through us or drain the Resend quota.
const MAX_FIELD = 200;
const MAX_COMMENTS = 5_000;
const MAX_BODY_BYTES = 25_000;

// Collapse to a single line so a value can't be smuggled into the subject header.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }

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
    if (value.trim().length > MAX_FIELD) {
      return NextResponse.json(
        { error: "One of the fields is too long." },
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
  if (comments.length > MAX_COMMENTS) {
    return NextResponse.json(
      { error: "Comments are too long (5,000 characters max)." },
      { status: 400 },
    );
  }

  if (!RESEND_API_KEY || !CONTACT_FROM) {
    console.error(
      `Contact form: ${!RESEND_API_KEY ? "RESEND_API_KEY" : "CONTACT_FROM"} is not set.`,
    );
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
