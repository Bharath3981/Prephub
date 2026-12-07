import { NextResponse, type NextRequest } from "next/server";
import { USERS, safeNext, sessionCookie } from "@/lib/session";

// was: pages/api/login.ts. One exported function per HTTP method; other methods get 405 automatically.
export async function POST(request: NextRequest) {
  const { user, next } = (await request.json().catch(() => ({}))) as { user?: unknown; next?: unknown };
  if (typeof user !== "string" || !USERS.includes(user)) {
    return NextResponse.json({ error: "Unknown user" }, { status: 401 });
  }
  const response = NextResponse.json({ next: safeNext(next) });
  response.headers.append("Set-Cookie", sessionCookie(user));
  return response;
}
