import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Quick check before any page renders: no session cookie → go to /login and
 * come back here afterwards.
 *
 * This only checks that the cookie exists. Pages and API routes still look the
 * user up (lib/session.ts), so a stale or forged cookie never gets further.
 */
export function middleware(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  if (pathname !== "/") loginUrl.searchParams.set("next", pathname + search);

  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Every page except /login. API routes answer 401 themselves, and static
  // files and Next.js internals are skipped.
  matcher: ["/((?!login|api/|_next/static|_next/image|favicon\\.ico|.*\\.[\\w]+$).*)"],
};
