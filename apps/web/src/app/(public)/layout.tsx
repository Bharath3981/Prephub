import type { ReactNode } from "react";
import { Announcement } from "@/components/public/announcement";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

/** The shell shared by every public page. Each part fetches (and caches) its own data. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Announcement />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
      <SiteFooter />
    </>
  );
}
