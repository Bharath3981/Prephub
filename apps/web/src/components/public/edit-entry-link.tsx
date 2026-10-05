import Link from "next/link";
import { cookies } from "next/headers";
import { PencilIcon } from "@/components/ui/icons";
import { iconButtonClass } from "@/components/ui/icon-button";
import { serverFetch } from "@/lib/api/server";

/**
 * A small "edit this entry" icon, shown only to a signed-in visitor who may edit entries.
 *
 * It runs on the server, so the link is already in the HTML that arrives (no flash, nothing for a
 * guest to inspect). It asks the API who the visitor is with their own cookies: the API, not this
 * component, decides what they may do. A visitor without a session costs nothing, since there is
 * no cookie to check. Any failure (expired token, API down) simply shows no icon.
 */
export async function EditEntryLink({ entryId }: { entryId: string }) {
  const cookie = (await cookies()).toString();
  if (!cookie.includes("access_token=")) return null;

  try {
    const { data } = await serverFetch<{ user: { permissions: string[] } }>("/api/v1/auth/me", { cookie });
    if (!data.user.permissions.includes("entry.edit")) return null;
  } catch {
    return null;
  }

  return (
    <Link
      href={`/admin/content/entries/${entryId}`}
      aria-label="Edit this entry"
      title="Edit this entry"
      className={iconButtonClass("accent", "border border-border")}
    >
      <PencilIcon />
    </Link>
  );
}
