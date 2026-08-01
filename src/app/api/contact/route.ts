import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { isConfigured, verifyFormToken } from "@/lib/form-token";
import { subscribeContact } from "@/lib/contacts";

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
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

// Collapse to a single line so a value can't be smuggled into the subject header.
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

async function readLimitedJson(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > MAX_BODY_BYTES) {
    return { error: "Request too large.", status: 413 as const };
  }

  const reader = request.body?.getReader();
  if (!reader) return { error: "Invalid request.", status: 400 as const };

  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return { error: "Request too large.", status: 413 as const };
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    const data = JSON.parse(body) as unknown;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { error: "Invalid request.", status: 400 as const };
    }
    return { data: data as Record<string, unknown> };
  } catch {
    return { error: "Invalid request.", status: 400 as const };
  }
}

export async function POST(request: Request) {
  const retryAfter = await rateLimit({
    name: "contact",
    id: clientKey(request),
    max: RATE_LIMIT_MAX,
    windowMs: RATE_LIMIT_WINDOW_MS,
  });
  if (retryAfter) {
    return NextResponse.json(
      { error: "Too many contact attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  const parsed = await readLimitedJson(request);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }
  const data = parsed.data;

  // Honeypot: real users leave this hidden field empty. Pretend success.
  if (typeof data.company_website === "string" && data.company_website.trim()) {
    return NextResponse.json({ ok: true });
  }

  // Timing check. A script that POSTs this endpoint directly never loaded the
  // page, so it has no signed token and cannot forge one. Unlike the honeypot
  // this does NOT fake success: a missing token is ambiguous (a real visitor's
  // token fetch could have failed), so the caller gets a recoverable error and
  // `retryToken`, which tells the form to mint a fresh one and let them resubmit.
  if (isConfigured) {
    const verdict = verifyFormToken(data.form_token);
    if (!verdict.ok) {
      console.warn(`Contact form: timing token rejected (${verdict.reason}).`);
      return NextResponse.json(
        { error: "Please take a moment, then send again.", retryToken: true },
        { status: 400 },
      );
    }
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

  const optedIn = data.subscribe === "yes" || data.subscribe === true;

  const text = [
    "New contact from intuitum.xyz",
    "",
    `Name:      ${fields.firstName} ${fields.lastName}`,
    `Job title: ${fields.jobTitle}`,
    `Email:     ${fields.email}`,
    `Company:   ${fields.company}`,
    // Recorded in the notification too, so there's a durable record of consent
    // outside Resend — which matters if anyone ever asks why they're on the list.
    `Updates:   ${optedIn ? "YES — opted in to marketing" : "no"}`,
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

  // Marketing opt-in, only if they ticked the box. Runs *after* the notification
  // has already sent, and its failure is swallowed: someone trying to reach a
  // human must not lose their message because the contacts API was unhappy.
  if (optedIn) {
    const sub = await subscribeContact({
      email: fields.email,
      firstName: fields.firstName,
      lastName: fields.lastName,
    });
    if (!sub.ok) {
      console.error(`Contact form: opt-in not recorded (${sub.reason}).`);
    }
  }

  return NextResponse.json({ ok: true });
}
