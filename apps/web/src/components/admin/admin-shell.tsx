"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Spinner } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { AuthProvider, useAuth } from "@/lib/auth/auth-context";
import { NAV, canSee } from "@/lib/admin/nav";
import { cn } from "@/lib/utils";

/** The admin frame: signs the visitor in (or sends them to /login) and draws the menu. */
export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Guard>{children}</Guard>
    </AuthProvider>
  );
}

function Guard({ children }: { children: ReactNode }) {
  const { user, isLoading, can, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Not signed in (the session could not be renewed): go to the login page and come back afterwards.
  useEffect(() => {
    if (!isLoading && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isLoading, user, pathname, router]);

  useEffect(() => setMenuOpen(false), [pathname]); // close the mobile menu after navigating

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (!can("admin.access")) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="text-xl font-semibold">No access</h1>
        <p className="mt-2 text-muted">
          You are signed in as {user.email}. Your account ({user.role}) cannot use the admin console. An administrator can
          change your role.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className={buttonClass("primary")}>
            Go to the site
          </Link>
          <Button variant="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </div>
    );
  }

  const sidebar = (
    <nav aria-label="Admin" className="space-y-7">
      {NAV.map((section) => {
        const items = section.items.filter((i) => canSee(i, can));
        if (items.length === 0) return null;
        return (
          <div key={section.title}>
            <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-wider text-foreground">{section.title}</p>
            {/* Sub items are indented under the bold heading; no divider lines. */}
            <ul className="space-y-0.5 pl-2">
              {items.map((item) => {
                const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn("block rounded-lg px-3 py-2 text-sm", active ? "bg-accent-soft font-semibold text-accent-strong" : "text-muted hover:bg-surface-2 hover:text-foreground")}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-surface px-4 py-2.5">
        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          className="rounded-lg px-2 py-1.5 text-lg hover:bg-surface-2 lg:hidden"
        >
          ☰
        </button>
        <Link href="/admin" className="font-semibold">
          Admin
        </Link>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <Link href="/" className={buttonClass("ghost", "sm")} target="_blank">
            View site ↗
          </Link>
          <Link href="/admin/account" className="hidden rounded-lg px-2 py-1 text-muted hover:bg-surface-2 sm:block">
            {user.email} · <span className="text-foreground">{user.role}</span>
          </Link>
          <ThemeToggle />
          <Button variant="secondary" size="sm" onClick={logout}>
            Log out
          </Button>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-60 shrink-0 bg-surface p-4 lg:block">{sidebar}</aside>
        {menuOpen && <aside className="absolute inset-x-0 z-20 bg-surface p-4 shadow-lg lg:hidden">{sidebar}</aside>}
        <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
