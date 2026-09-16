import { NextRequest, NextResponse } from "next/server";

/** Serve e's independent route tree on its host; keep /e available in previews. */
export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0].toLowerCase();
  if (host !== "e.intuitum.sh" && host !== "e.localhost")
    return NextResponse.next();
  const { pathname } = request.nextUrl;
  const docsAlias = {
    "/docs/customization": "/docs/customize",
    "/docs/prompts": "/docs/prompt-templates",
  }[pathname];
  if (docsAlias) {
    const destination = request.nextUrl.clone();
    destination.pathname = docsAlias;
    return NextResponse.redirect(destination, 308);
  }
  if (pathname === "/e") {
    const home = request.nextUrl.clone();
    home.pathname = "/";
    return NextResponse.redirect(home, 308);
  }
  // Reuse the protected contact endpoints on e's host, including the existing firewall path.
  if (pathname === "/api/contact" || pathname === "/api/form-token")
    return NextResponse.next();
  if (pathname.startsWith("/_next/") || pathname.startsWith("/e/"))
    return NextResponse.next();
  const destination = request.nextUrl.clone();
  destination.pathname =
    pathname === "/favicon.ico"
      ? "/e/icon.svg"
      : `/e${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(destination);
}
