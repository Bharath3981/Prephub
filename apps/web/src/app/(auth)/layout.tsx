import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getSiteSettings } from "@/lib/site";

/** A plain centered card for login, forgot password and reset password. */
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const site = await getSiteSettings();
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <ThemeToggle className="absolute right-4 top-4" />
      <Link href="/" className="mb-8 text-xl font-semibold tracking-tight">
        {site["site.name"]}
      </Link>
      <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-6 shadow-sm">{children}</div>
      <Link href="/" className="mt-6 text-sm text-muted hover:text-foreground">
        ← Back to the site
      </Link>
    </div>
  );
}
