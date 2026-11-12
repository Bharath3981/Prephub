"use client";

import { useEffect, useState } from "react";

// A "live dashboard" for the products: it keeps a big list of rows, tracks the window size to know how many rows fit,
// polls every second, and remembers each visit.

type Row = { id: number; label: string; values: number[] };

function makeRows(count: number): Row[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    label: `item-${i}-${"x".repeat(60)}`,
    values: Array.from({ length: 20 }, (_, j) => i * j),
  }));
}

// Module-level: this file stays loaded while you navigate, so these variables live as long as the tab.
let mountCount = 0;
const visitLog: { visitedAt: number; sample: Row[] }[] = [];

export function LiveDashboard() {
  const [rows] = useState(() => makeRows(20000));
  const [visibleRows, setVisibleRows] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [mounts, setMounts] = useState(0);

  useEffect(() => {
    mountCount += 1;
    setMounts(mountCount);

    // A copy of the rows to compare against, so the dashboard can tell when something changed.
    const baseline = rows.map((row) => ({ ...row, values: [...row.values] }));

    // How many rows fit on the screen.
    const updateVisible = () => setVisibleRows(Math.min(baseline.length, Math.floor(window.innerHeight / 24)));
    updateVisible();
    window.addEventListener("resize", updateVisible);

    // Poll every second.
    setInterval(() => {
      setTicks((t) => t + 1);
      setVisibleRows(Math.min(baseline.length, Math.floor(window.innerHeight / 24)));
    }, 1000);

    // Remember this visit.
    visitLog.push({ visitedAt: Date.now(), sample: makeRows(2000) });
  }, [rows]);

  return (
    <div>
      <p>
        Mounted <b>{mounts}</b> time(s) in this tab. Visible rows: <b>{visibleRows}</b>. Poll tick: <b>{ticks}</b>.
      </p>
      <ul style={{ margin: 0 }}>
        {rows.slice(0, 5).map((row) => (
          <li key={row.id}>
            {row.id}: {row.label.slice(0, 20)}... ({row.values.length} values)
          </li>
        ))}
      </ul>
    </div>
  );
}
