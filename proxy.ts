import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Route protection for the admin area. This is a first gate only — every
// admin page and API handler ALSO verifies the session server-side
// (lib/auth.ts getSessionUser / requireAdmin).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  const hasSession = !!request.cookies.get("haya_session")?.value;
  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
