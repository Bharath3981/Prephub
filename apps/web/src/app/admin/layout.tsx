import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Spinner } from "@/components/ui/card";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  // The shell reads the current URL (usePathname), which only exists at request time: Suspense lets
  // Next.js prerender everything around it and fill this part in per request.
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><Spinner /></div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
