import { useState, useSyncExternalStore } from "react";

// ---------------------------------------------------------------------------------------------
// Step 1: a variable that lives OUTSIDE React (not state, not a prop).
// ---------------------------------------------------------------------------------------------
let score = 0;

// ---------------------------------------------------------------------------------------------
// Step 2: React needs to be told when the variable changes. So we keep a list of "listeners"
//         (functions to call) and call them every time we change the variable.
// ---------------------------------------------------------------------------------------------
const listeners = new Set<() => void>();

function changeScore() {
  score = score + 1; // change the variable
  listeners.forEach((listener) => listener()); // tell everyone who is listening
}

// The two functions that useSyncExternalStore needs:
function subscribe(listener: () => void) {
  listeners.add(listener); // "call me when the variable changes"
  return () => listeners.delete(listener); // "stop calling me" (React uses this when the component is removed)
}
function getSnapshot() {
  return score; // "what is the value right now?"
}

// ---------------------------------------------------------------------------------------------
// Step 3a: WITHOUT the hook. We read the variable, but React is never told when it changes.
// ---------------------------------------------------------------------------------------------
function WithoutHook() {
  const [, setNumber] = useState(0);
  return (
    <div className="space-y-3">
      <p className="text-2xl font-semibold">score on the screen: {score}</p>
      <div className="flex flex-wrap gap-2">
        <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500" onClick={changeScore}>
          Change the variable
        </button>
        <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100" onClick={() => setNumber((n) => n + 1)}>
          Re-render this component
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Step 3b: WITH the hook. React subscribes, and re-renders when the variable changes.
// ---------------------------------------------------------------------------------------------
function WithHook() {
  const currentScore = useSyncExternalStore(subscribe, getSnapshot);
  return (
    <div className="space-y-3">
      <p className="text-2xl font-semibold">score on the screen: {currentScore}</p>
      <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500" onClick={changeScore}>
        Change the variable
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
export function UseSyncExternalStore() {
  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">The idea</h2>
        <p className="text-sm text-slate-700">
          There is a normal variable outside React: <code>let score = 0</code>. When it changes, a component should show the new value.{" "}
          <code>useSyncExternalStore(subscribe, getSnapshot)</code> does that: <code>subscribe</code> says &quot;call me when it changes&quot; and{" "}
          <code>getSnapshot</code> says &quot;what is the value now?&quot;. Both panels below read the same variable.
        </p>
      </section>

      <section className={section}>
        <h2 className="font-semibold">1. Without the hook</h2>
        <p className="text-sm text-slate-600">
          Click &quot;Change the variable&quot; a few times: the screen stays the same, because React was not told. Then click &quot;Re-render this
          component&quot;: now it shows the real value.
        </p>
        <WithoutHook />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. With useSyncExternalStore</h2>
        <p className="text-sm text-slate-600">Click &quot;Change the variable&quot;: the screen updates by itself every time.</p>
        <WithHook />
      </section>
    </div>
  );
}
