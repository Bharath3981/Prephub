import type { ReactNode } from "react";
import { Announcement } from "@/components/public/announcement";
import { MainShell } from "@/components/public/main-shell";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

/** The shell shared by every public page. Each part fetches (and caches) its own data. MainShell sets the content width (the playground is full width). */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Announcement />
      <SiteHeader />
      <MainShell>{children}</MainShell>
      <SiteFooter />
    </>
  );
}
