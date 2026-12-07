import { NextResponse } from "next/server";
import { clearedCookie } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.headers.append("Set-Cookie", clearedCookie);
  return response;
}
