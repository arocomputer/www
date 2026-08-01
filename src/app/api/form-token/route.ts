import { NextResponse } from "next/server";
import { isConfigured, mintFormToken } from "@/lib/form-token";

// Mints the timing token the contact form submits back. HMAC needs Node crypto.
export const runtime = "nodejs";
// Never cached or prerendered — a cached token would carry a stale timestamp,
// which is the one thing this endpoint exists to get right.
export const dynamic = "force-dynamic";

// Its own route rather than a GET on /api/contact, deliberately: the firewall
// rate-limit rule matches that path for every method, so serving tokens from it
// would spend the contact form's request budget on page views.
export function GET() {
  if (!isConfigured) {
    return NextResponse.json(
      { token: null },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
  return NextResponse.json(
    { token: mintFormToken() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
