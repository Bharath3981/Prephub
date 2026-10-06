import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs before every /admin request (called middleware before Next.js 16), on the server.
 *
 * It can only check that the access-token cookie EXISTS; it cannot verify it (that is the API's job,
 * on every call) and it cannot renew it (the refresh cookie is restricted to /api/v1/auth, so the
 * browser never sends it here). If the cookie is gone, the visitor goes to /login, whose page renews
 * the session silently and sends them back to where they were.
 *
 * So this is a convenience (no flash of admin UI, no pointless requests), NOT the security boundary:
 * the API refuses every unauthenticated or unauthorised call regardless.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("access_token")) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = "";
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(login);
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store"); // admin pages are personal
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

// Only these paths pay the cost of running the proxy.
export const config = { matcher: ["/admin/:path*"] };
