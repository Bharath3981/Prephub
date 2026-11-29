"use server";

import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { serverFetch } from "@/lib/api/server";

/**
 * Purges the cached public pages after an admin changes content, so readers see it within seconds
 * instead of waiting for the 60 s revalidate window.
 *
 * A Server Action is a public HTTP endpoint: anyone can POST to it. So it first checks the caller is
 * may change something, by asking the API with the caller's own cookies (the API decides). "admin.access" alone is
 * not enough: anyone who signs up with Google has it, with view permissions only.
 */
export async function revalidatePublicSite(): Promise<void> {
  const cookie = (await cookies()).toString();
  const { data } = await serverFetch<{ user: { permissions: string[] } }>("/api/v1/auth/me", { cookie });
  const canChange = data.user.permissions.some((p) => p !== "admin.access" && !p.endsWith(".view"));
  if (!canChange) throw new Error("Not allowed");

  // Next.js 16: the second argument is required. { expire: 0 } expires the entries immediately, so the
  // next visitor gets fresh content (the default "max" would serve the stale page once while refreshing).
  revalidateTag("content", { expire: 0 }); // categories, sections, entries, tags, search
  revalidateTag("settings", { expire: 0 }); // site name, banner
}
