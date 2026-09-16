import { NextRequest, NextResponse } from "next/server";
import { DOCS_ALIASES } from "@/lib/e/docs-aliases";

/** Serve e's route tree on its host, strip the internal /e prefix from public URLs, and keep /e for previews. */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0].toLowerCase();
  if (host !== "e.intuitum.sh" && host !== "e.localhost")
    return NextResponse.next();
  const { pathname } = request.nextUrl;
  // Strip the internal /e prefix so the product host shows /docs, not /e/docs.
  if (pathname === "/e" || pathname.startsWith("/e/")) {
    const clean = request.nextUrl.clone();
    clean.pathname = pathname.slice(2) || "/";
    return NextResponse.redirect(clean, 308);
  }
  const docsAlias = DOCS_ALIASES[pathname];
  if (docsAlias) {
    const destination = request.nextUrl.clone();
    destination.pathname = docsAlias;
    return NextResponse.redirect(destination, 308);
  }
  // Reuse the protected contact endpoints on e's host, including the existing firewall path.
  if (pathname === "/api/contact" || pathname === "/api/form-token")
    return NextResponse.next();
  if (pathname.startsWith("/_next/")) return NextResponse.next();
  const destination = request.nextUrl.clone();
  destination.pathname =
    pathname === "/favicon.ico"
      ? "/e/icon.svg"
      : `/e${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(destination);
}
