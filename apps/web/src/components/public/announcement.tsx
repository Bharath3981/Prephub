import { getSiteSettings } from "@/lib/site";
import { cn } from "@/lib/utils";

/** The banner an admin can switch on in Settings (shown on every public page). */
export async function Announcement() {
  const { "site.announcement": banner } = await getSiteSettings();
  if (!banner.enabled || !banner.message) return null;
  return (
    <div
      role="status"
      className={cn(
        "px-4 py-2 text-center text-sm font-medium",
        banner.level === "warning" ? "bg-warning-soft text-warning" : "bg-accent-soft text-accent-strong",
      )}
    >
      {banner.message}
    </div>
  );
}
