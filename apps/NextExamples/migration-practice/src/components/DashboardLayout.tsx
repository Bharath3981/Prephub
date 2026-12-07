"use client";
import Link from "next/link";
import { usePathname } from "next/navigation"; // was: useRouter from next/router
import { useState, type ReactNode } from "react";

// Type in the box, then switch between Overview and Settings: the text stays, because the layout is not remounted.
// Check that this is still true after the migration.
export function DashboardLayout({ children }: { children: ReactNode }) {
  const [note, setNote] = useState("");
  const pathname = usePathname();
  const link = (href: string, label: string) => (
    <Link href={href} className={`rounded-lg px-3 py-2 text-sm font-medium ${pathname === href ? "bg-indigo-100 text-indigo-700" : "hover:bg-slate-100"}`}>
      {label}
    </Link>
  );

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="card flex h-fit flex-col gap-2">
        {link("/dashboard", "Overview")}
        {link("/dashboard/settings", "Settings")}
        <label className="mt-3 text-xs text-slate-500">
          Quick note (layout state)
          <input className="input mt-1" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Type, then switch tabs" />
        </label>
      </aside>
      <section>{children}</section>
    </div>
  );
}
