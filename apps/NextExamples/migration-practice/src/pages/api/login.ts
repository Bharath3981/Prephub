import type { NextApiRequest, NextApiResponse } from "next";
import { safeNext, sessionCookie } from "@/lib/session";

const USERS = ["asha", "ravi"];

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { user, next } = (req.body ?? {}) as { user?: unknown; next?: unknown };
  if (typeof user !== "string" || !USERS.includes(user)) return res.status(401).json({ error: "Unknown user" });

  res.setHeader("Set-Cookie", sessionCookie(user));
  return res.status(200).json({ next: safeNext(next) });
}
