import { NextResponse } from "next/server";
import { isConfigured, mintFormToken } from "@/lib/contact/form-token";

// Mints the timing token the contact form submits back. HMAC needs Node crypto.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Issue an uncached token outside the contact request budget. */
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
