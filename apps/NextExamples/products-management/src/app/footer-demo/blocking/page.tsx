import { SiteFooter } from "@/components/SiteFooter";

// PROBLEM: the page awaits the slow footer, so the server sends nothing for ~300 ms (high TTFB).
// instant = false lets this page block on the server (Cache Components would otherwise complain).
export const instant = false;

export default function BlockingPage() {
  return (
    <div style={{ padding: 16 }}>
      <header style={{ borderBottom: "1px solid #999", paddingBottom: 12 }}>Header (fast)</header>
      <main style={{ paddingTop: 12 }}>
        <h1>Blocking footer</h1>
        <p>Main content (fast). The footer below makes the whole page wait.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
