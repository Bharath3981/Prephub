import { useCallback, useEffect, useState } from "react";

const btn = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500";

// ---------------------------------------------------------------------------------------------
// The heavy logic: pretend it takes 200 ms (a busy loop).
// ---------------------------------------------------------------------------------------------
function heavyLogic(seconds = 900) {
  const start = performance.now();
  while (performance.now() - start < seconds) {
    /* slow on purpose */
  }
  return "result";
}

// ---------------------------------------------------------------------------------------------
// The report. It runs the heavy logic in a useEffect that depends on `getData`:
// "run again whenever getData is a different function than last time".
// It does not use the theme, it counts how many times the heavy logic ran.
// ---------------------------------------------------------------------------------------------
function Report({ getData }: { getData: () => string }) {
  const [runs, setRuns] = useState(0);

  useEffect(() => {
    getData(); // heavy logic
    setRuns((n) => n + 1);
  }, [getData]);

  return <p className="text-sm">Heavy logic ran <b>{runs}</b> times</p>;
}

// ---------------------------------------------------------------------------------------------
// 1. WITHOUT useCallback: switching the theme changes state, the page renders again, and
//    getData is a NEW function, so the effect in Report runs the heavy logic again.
// ---------------------------------------------------------------------------------------------
function WithoutUseCallback() {
  const [dark, setDark] = useState(false);

  const getData = () => heavyLogic();

  return (
    <div className="space-y-3">
      <button className={btn} onClick={() => setDark(!dark)}>
        Switch theme
      </button>
      <div className={`rounded-md p-3 ${dark ? "bg-slate-900 text-slate-100" : "border bg-white text-slate-900"}`}>
        <Report getData={getData} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// 2. WITH useCallback: getData is the same function every time, so the effect does not run again.
// ---------------------------------------------------------------------------------------------
function WithUseCallback() {
  const [dark, setDark] = useState(false);

  const getData = useCallback(() => heavyLogic(), []);

  return (
    <div className="space-y-3">
      <button className={btn} onClick={() => setDark(!dark)}>
        Switch theme
      </button>
      <div className={`rounded-md p-3 ${dark ? "bg-slate-900 text-slate-100" : "border bg-white text-slate-900"}`}>
        <Report getData={getData} />
        <input className="w-16 rounded-md border px-2 py-1 text-sm" type="number" value={dark ? 1 : 0} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
export function UseCallback1() {
  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">The idea</h2>
        <p className="text-sm text-slate-700">
          Switching the theme updates a state variable, so the page renders again. The report has a <code>useEffect</code> that runs heavy logic
          whenever its <code>getData</code> prop changes. Without <code>useCallback</code> the page creates a new <code>getData</code> function on
          every render, so the heavy logic runs again for nothing. With <code>useCallback</code> the function stays the same and the logic runs once.
        </p>
      </section>

      <section className={section}>
        <h2 className="font-semibold">1. Without useCallback</h2>
        <p className="text-sm text-slate-600">Click &quot;Switch theme&quot;: the count goes up and the switch is slow.</p>
        <WithoutUseCallback />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. With useCallback</h2>
        <p className="text-sm text-slate-600">Click &quot;Switch theme&quot;: the count stays and the switch is instant.</p>
        <WithUseCallback />
      </section>
    </div>
  );
}
