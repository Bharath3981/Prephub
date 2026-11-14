import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";

// Runs before a request reaches the page (in Next.js 16 the old "middleware" is called "proxy").
//
// It is only the FIRST gate: a fast check that the browser has a session cookie, so an obvious visitor without one is sent to the login
// page straight away. It cannot know if the cookie is real, so it is NOT the security. The real check is in the page and the Server Actions
// (requireUser in src/lib/auth.ts), which look the session up in the database.
export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

// Only the private pages go through the proxy.
export const config = { matcher: ["/account/:path*"] };
