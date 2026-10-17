"use client";

import { useRef, useState } from "react";

const btn = "rounded-md border border-border bg-surface px-3 py-1.5 text-sm hover:border-accent";
const card = "rounded-xl border border-border bg-surface p-5 space-y-3";

/** 1. Updater function: `setCount(count + 1)` x3 reads the same stale `count`; `setCount(c => c + 1)` x3 chains. */
function Updater() {
  const [count, setCount] = useState(0);
  return (
    <section className={card}>
      <h2 className="font-semibold">1. Value vs updater function</h2>
      <p className="text-3xl font-bold tabular-nums">{count}</p>
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            setCount(count + 1); // all three calls use the same `count` from this render
            setCount(count + 1);
            setCount(count + 1);
          }}
        >
          +3 with value (ends at +1)
        </button>
        <button
          className={btn}
          onClick={() => {
            setCount((c) => c + 1); // each call receives the latest queued value
            setCount((c) => c + 1);
            setCount((c) => c + 1);
          }}
        >
          +3 with updater (+3)
        </button>
        <button className={btn} onClick={() => setCount(0)}>Reset</button>
      </div>
    </section>
  );
}

/** 2. Objects: state is replaced, not merged. Mutating the same object does not re-render. */
function ObjectState() {
  const [user, setUser] = useState({ name: "Asha", age: 30 });
  return (
    <section className={card}>
      <h2 className="font-semibold">2. Objects: copy, do not mutate</h2>
      <p className="font-mono text-sm">{JSON.stringify(user)}</p>
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            user.age += 1; // mutation: same reference, React bails out, screen does not change
          }}
        >
          Mutate age (nothing happens)
        </button>
        <button className={btn} onClick={() => setUser({ ...user, age: user.age + 1 })}>
          Copy age +1 (works)
        </button>
        <button className={btn} onClick={() => setUser({ age: 99 } as typeof user)}>
          Replace without spread (name lost)
        </button>
      </div>
      <p className="text-sm text-muted">After mutating, click &quot;Copy age +1&quot;: the hidden mutation shows up, proving the value did change.</p>
    </section>
  );
}

/** 3. Lazy initial state: the function runs only on the first render. */
function expensiveInit(log: () => void) {
  log();
  return 42;
}
function Lazy() {
  const eager = useRef(0);
  const lazy = useRef(0);
  const [, force] = useState(0);
  const [a] = useState(expensiveInit(() => eager.current++)); // runs on EVERY render
  const [b] = useState(() => expensiveInit(() => lazy.current++)); // runs once
  return (
    <section className={card}>
      <h2 className="font-semibold">3. Lazy initial state</h2>
      <p className="text-sm">
        <code>useState(expensiveInit())</code> called it <b>{eager.current}</b> times; <code>useState(() =&gt; expensiveInit())</code> called it{" "}
        <b>{lazy.current}</b> time(s). Values: {a}, {b}.
      </p>
      <button className={btn} onClick={() => force((n) => n + 1)}>Re-render</button>
      <p className="text-sm text-muted">The ignored argument is still evaluated each render unless you pass a function. (Strict Mode in development may double the counts.)</p>
    </section>
  );
}

/** 4. Same value bails out: setting the identical value does not re-render children. */
function BailOut() {
  const [n, setN] = useState(0);
  const renders = useRef(0);
  renders.current += 1;
  return (
    <section className={card}>
      <h2 className="font-semibold">4. Same value, no re-render</h2>
      <p className="text-sm">
        n = <b>{n}</b>, this component rendered <b>{renders.current}</b> times.
      </p>
      <div className="flex gap-2">
        <button className={btn} onClick={() => setN(5)}>Set to 5</button>
        <button className={btn} onClick={() => setN(0)}>Set to 0</button>
      </div>
      <p className="text-sm text-muted">Click &quot;Set to 5&quot; repeatedly: after the first change the render count stops growing (Object.is equal).</p>
    </section>
  );
}

export function UseStateDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Updater />
      <ObjectState />
      <Lazy />
      <BailOut />
    </div>
  );
}
