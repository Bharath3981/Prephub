import { useState } from "react";

// State lives in the component; each click schedules a re-render with the new value.
export function Counter() {
  const [count, setCount] = useState(0);
  console.log("Counter render", count);
  return (
    <div className="flex items-center gap-3">
      <button
        className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-500"
        onClick={() => setCount((c) => c + 1)}
      >
        Clicked {count} times
      </button>
      <button className="rounded-md border px-3 py-1.5 hover:bg-slate-100" onClick={() => setCount(0)}>
        Reset
      </button>
    </div>
  );
}
