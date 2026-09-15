import { NextResponse } from "next/server";
import { verifyUnsubToken, unsubscribeEmail } from "@/lib/email/unsubscribe";

// HMAC verification uses Node crypto — pin the Node runtime, not Edge.
export const runtime = "nodejs";

// RFC 8058 one-click endpoint. Mail clients (Gmail, Apple Mail) POST here when a
// recipient taps the native "Unsubscribe" button; the signed token rides in the
// URL that was placed in the List-Unsubscribe header. Per the spec this must
// return 200/202 with no body, and it must be idempotent — so we treat an
// invalid token or a downstream failure as a no-op and still return 200 rather
// than leaking whether the address was known.
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const email = verifyUnsubToken(token);
  if (email) {
    const result = await unsubscribeEmail(email);
    if (!result.ok)
      console.error(
        "One-click unsubscribe failed:",
        result.reason,
        "for a token holder",
      );
  }
  return new NextResponse(null, { status: 200 });
}

// A person opening the header URL in a browser lands here — send them to the
// branded page (which confirms before acting, so a link scanner's GET is safe).
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  return NextResponse.redirect(
    new URL(`/unsubscribe?token=${encodeURIComponent(token)}`, request.url),
  );
}
