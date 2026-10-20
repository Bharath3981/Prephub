import { useLayoutEffect, useMemo, useRef, useState } from "react";

const btn = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500";
const numbers = Array.from({ length: 100 }, (_, i) => i + 1);

// ---------------------------------------------------------------------------------------------
// An expensive calculation: pretend it takes 200 ms (a busy loop). It keeps only the even
// numbers, and its result is a list.
// ---------------------------------------------------------------------------------------------
function getEvenNumbers(list: number[]) {
  const start = performance.now();
  while (performance.now() - start < 200) {
    /* wait */
  }
  return list.filter((n) => n % 2 === 0);
}

// ---------------------------------------------------------------------------------------------
// One panel with a theme switch. `memoized` decides if the calculation is remembered.
// The calculation does NOT use the theme, but it sits in the same component, so it runs
// every time the component renders.
// ---------------------------------------------------------------------------------------------
function Panel({ memoized }: { memoized: boolean }) {
  const [dark, setDark] = useState(false); // the theme lives only in this panel

  // Runs on EVERY render:
  const plainResult = memoized ? null : getEvenNumbers(numbers);
  // Runs only the first time (no dependencies), then the remembered result is reused:
  const memoResult = useMemo(() => (memoized ? getEvenNumbers(numbers) : null), [memoized]);
  const evens = plainResult ?? memoResult ?? [];

  // Measure: from the click until React has put the new screen in the DOM.
  const clickedAt = useRef(0);
  const [ms, setMs] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (clickedAt.current) setMs(Math.round(performance.now() - clickedAt.current));
  }, [dark]);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          className={btn}
          onClick={() => {
            clickedAt.current = performance.now();
            setDark(!dark);
          }}
        >
          Switch theme
        </button>
        <span className="text-sm text-slate-600">{ms === null ? "click to measure" : `last switch took ${ms} ms`}</span>
      </div>
      <div className={`rounded-md p-3 text-sm ${dark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900 border"}`}>
        {evens.length} even numbers: {evens.slice(0, 12).join(", ")} ...
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
export function UseMemo() {
  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">The idea</h2>
        <p className="text-sm text-slate-700">
          Switching the theme changes state, so the component renders again and runs <b>all</b> the code in it, including a slow calculation that
          has nothing to do with the theme. <code>useMemo(fn, deps)</code> remembers the result of <code>fn</code> and only runs it again when a
          value in <code>deps</code> changes. Here <code>deps</code> is empty, so the calculation runs once.
        </p>
      </section>

      <section className={section}>
        <h2 className="font-semibold">1. Without useMemo (slow)</h2>
        <p className="text-sm text-slate-600">Click &quot;Switch theme&quot;: the calculation runs again, the switch takes about 200 ms.</p>
        <Panel memoized={false} />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. With useMemo (fast)</h2>
        <p className="text-sm text-slate-600">Click &quot;Switch theme&quot;: the remembered result is reused, the switch is instant.</p>
        <Panel memoized />
      </section>
    </div>
  );
}
