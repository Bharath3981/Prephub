import Link from "next/link";
import { useState, type ReactNode } from "react";

// Type in the box, then switch between Overview and Settings: the text stays, because the layout is not remounted.
// Check that this is still true after the migration.
export function DashboardLayout({ children }: { children: ReactNode }) {
  const [note, setNote] = useState("");

  return (
    <div className="dashboard">
      <aside>
        <Link href="/dashboard">Overview</Link>
        <Link href="/dashboard/settings">Settings</Link>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Layout state" />
      </aside>
      <section>{children}</section>
    </div>
  );
}
