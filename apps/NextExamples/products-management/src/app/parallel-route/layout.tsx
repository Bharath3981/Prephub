import Link from "next/link";
import type { ReactNode } from "react";

// PARALLEL ROUTES: a folder that starts with @ is a "slot", not a URL part.
//   @team       -> the `team` prop
//   @analytics  -> the `analytics` prop
//   page.tsx    -> the `children` prop (children is the one slot that needs no folder)
// The layout decides where each slot goes. All three are rendered side by side, and each streams on its own:
// the fast one appears first, the slow one shows its own loading.tsx until it is ready.
export default function ParallelLayout({
  children,
  team,
  analytics,
}: {
  children: ReactNode;
  team: ReactNode;
  analytics: ReactNode;
}) {
  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Parallel routes</h2>
      <nav style={{ display: "flex", gap: 16, marginBottom: 12 }}>
        <Link href="/parallel-route">Dashboard</Link>
        <Link href="/parallel-route/settings">Team settings</Link>
      </nav>
      <section style={box}>{children}</section>
      <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
        <section style={{ ...box, flex: 1 }}>{team}</section>
        <section style={{ ...box, flex: 1 }}>{analytics}</section>
      </div>
    </div>
  );
}

const box = { border: "1px solid #999", padding: 12 };
