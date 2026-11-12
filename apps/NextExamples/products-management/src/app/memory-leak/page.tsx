import { LiveDashboard } from "./LiveDashboard";

// /memory-leak: a page that leaks memory. Find the leak with Chrome DevTools, then fix it.
export default function MemoryLeakPage() {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Memory leak exercise</h1>
      <p>
        Go to another page with the menu (Home, Products...) and come back here, again and again. Watch the memory in Chrome DevTools.
        Use <code>yarn build</code> and <code>yarn start</code> for clean numbers (the dev server runs effects twice and adds its own overhead).
      </p>
      <LiveDashboard />
    </div>
  );
}
