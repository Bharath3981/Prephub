import { useEffect, useRef, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

// ---------------------------------------------------------------------------------------------
// The screen part, shared by the three versions below, so the only thing that differs is the effect.
// "ticks" counts how many times the timer fired, "count" is the state that should go up with it.
// ---------------------------------------------------------------------------------------------
function View(props: { title: string; note: string; count: number; ticks: number; running: boolean; onToggle: () => void; onReset: () => void; extra?: string }) {
  const { title, note, count, ticks, running, onToggle, onReset, extra } = props;
  return (
    <section className={section}>
      <h2 className="font-semibold">{title}</h2>
      <div className="flex items-end gap-6">
        <div>
          <p className="text-xs text-slate-500">count (state)</p>
          <p className="text-3xl font-bold tabular-nums">{count}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">timer fired</p>
          <p className="text-3xl font-bold tabular-nums text-slate-400">{ticks}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={onToggle}>
          {running ? "Stop" : "Start"}
        </button>
        <button className={btn} onClick={onReset}>
          Reset
        </button>
      </div>
      <p className="text-sm text-slate-600">{note}</p>
      {extra && <p className="text-sm font-medium text-slate-700">{extra}</p>}
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 1. STUCK. setCount(count + 1) inside the interval.
//
//    The effect runs when "running" becomes true. The function passed to setInterval is created
//    in THAT render, so the `count` it reads is the value of that render (a snapshot). The effect
//    does not run again (count is not in the dependency list), so the function is never replaced:
//    every second it does setCount(0 + 1). The timer keeps firing, but count stays at 1.
//
//    Try it: Start, wait 3 seconds. "timer fired" goes up, "count" stops at 1.
//    Stop, then Start again: the effect runs again, this time it sees count = 1 and sets 2. It moves
//    by one and sticks again.
// ---------------------------------------------------------------------------------------------
function Stuck() {
  const [count, setCount] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval((updatedCount: number) => {
      setCount(updatedCount + 1); // `count` is the value from the render in which this effect ran
      setTicks((t) => t + 1); // an updater, only so that "timer fired" can count correctly
    }, 1000, count);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- count is left out on purpose: this is the bug
  }, [running]);

  return (
    <View
      title="1. Stuck: setCount(count + 1)"
      note="The timer's function was created in a render where count was 0, and it is never replaced, so it always sets 0 + 1."
      count={count}
      ticks={ticks}
      running={running}
      onToggle={() => setRunning((r) => !r)}
      onReset={() => {
        setRunning(false);
        setCount(0);
        setTicks(0);
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// 2. FIX A: the updater function. setCount((c) => c + 1).
//
//    React does not run the function now. It keeps it in the queue and calls it with the LATEST
//    state when it processes the update. The timer's function no longer needs to read `count`, so it
//    cannot be stale, and the effect does not need `count` in its dependency list. The interval is
//    created once per Start and left alone.
// ---------------------------------------------------------------------------------------------
function Updater() {
  const [count, setCount] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setCount((c) => c + 1); // c is the latest value, whenever React processes the update
      setTicks((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <View
      title="2. Fix: setCount((c) => c + 1)"
      note="The function receives the latest value from React instead of reading an old one, so it counts 1, 2, 3, ..."
      count={count}
      ticks={ticks}
      running={running}
      onToggle={() => setRunning((r) => !r)}
      onReset={() => {
        setRunning(false);
        setCount(0);
        setTicks(0);
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// 3. ALTERNATIVE: put `count` in the dependency array.
//
//    It works: after every change the effect cleans up the old interval and creates a new one with a
//    fresh `count`. But the interval is destroyed and rebuilt every second, the next tick is always
//    a full second after the render (so the timer drifts), and anything slower than the interval
//    could skip ticks. Prefer the updater form when the new value only depends on the old one.
// ---------------------------------------------------------------------------------------------
function Deps() {
  const [count, setCount] = useState(0);
  const [ticks, setTicks] = useState(0);
  const [running, setRunning] = useState(false);
  const created = useRef(0); // how many intervals were created (read on the next render)

  useEffect(() => {
    if (!running) return;
    created.current += 1;
    const id = setInterval(() => {
      setCount(count + 1);
      setTicks((t) => t + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running, count]); // count is listed: a new interval after every tick

  return (
    <View
      title="3. Alternative: count in the dependency array"
      note="Correct, but the interval is cleared and created again after every tick."
      count={count}
      ticks={ticks}
      running={running}
      onToggle={() => setRunning((r) => !r)}
      onReset={() => {
        setRunning(false);
        setCount(0);
        setTicks(0);
        created.current = 0;
      }}
      extra={`intervals created so far: ${created.current}`}
    />
  );
}

// ---------------------------------------------------------------------------------------------
export function UseStateStaleClosure() {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        Press Start on each panel and watch for a few seconds. The grey number is how many times the timer fired; the big number is the state.
      </p>
      <Stuck />
      <Updater />
      <Deps />
    </div>
  );
}
