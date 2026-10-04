import "server-only";
import { serverFetch } from "@/lib/api/server";
import type { PublicSettings } from "@/lib/api/types";

/** Used when the API is unreachable, so the page shell can still render. */
const FALLBACK: PublicSettings = {
  "site.name": "PrepHub",
  "site.tagline": "Interview preparation, one concept at a time",
  "site.announcement": { enabled: false, message: "", level: "info" },
  "site.contactEmail": "",
  "home.featuredCategories": 6,
};

/** Site name, tagline and banner: editable by an admin, cached and purged by the "settings" tag. */
export async function getSiteSettings(): Promise<PublicSettings> {
  try {
    const { data } = await serverFetch<{ settings: PublicSettings }>("/api/v1/delivery/settings", {
      revalidate: 60,
      tags: ["settings"],
    });
    return { ...FALLBACK, ...data.settings };
  } catch {
    return FALLBACK;
  }
}
