import { useEffect, useRef, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

// ---------------------------------------------------------------------------------------------
// useRef gives you one box, { current: ... }, that is the SAME box on every render.
// Changing box.current does not re-render the component. Two main uses:
//   1. hold a DOM element (focus it, scroll it, measure it)
//   2. keep a value that must survive re-renders but is not shown on the screen
// ---------------------------------------------------------------------------------------------

// ---------------------------------------------------------------------------------------------
// 1. A DOM element. React puts the real <input> into inputRef.current after the component is on the screen.
//    (During the very first render it is still null, so use it in event handlers and effects.)
// ---------------------------------------------------------------------------------------------
function FocusInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <section className={section}>
      <h2 className="font-semibold">1. Get a DOM element</h2>
      <input ref={inputRef} className="w-full rounded-md border px-3 py-1.5 text-sm" placeholder="Click the button, this box gets the cursor" />
      <button className={btn} onClick={() => inputRef.current?.focus()}>
        Focus the input
      </button>
      <p className="text-sm text-slate-600">
        <code>inputRef.current</code> is the real DOM node, so <code>.focus()</code> works. The component does not re-render.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 2. A normal variable, a ref and state, side by side.
//
//    plain: a new variable on every render, so it is always back at 0.
//    ref:   the same box on every render, so it keeps its value, but changing it does not re-render,
//           so the screen shows the new value only after something else re-renders.
//    state: keeps its value AND a change re-renders at once.
// ---------------------------------------------------------------------------------------------
function RefVsState() {
  let plain = 0;
  const ref = useRef(0);
  const [state, setState] = useState(0);
  const [, setRerender] = useState(0);
  const renders = useRef(0);
  renders.current += 1;

  return (
    <section className={section}>
      <h2 className="font-semibold">2. Variable, ref and state</h2>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-xs text-slate-500">plain variable</p>
          <p className="text-3xl font-bold tabular-nums">{plain}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">ref.current</p>
          <p className="text-3xl font-bold tabular-nums">{ref.current}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">state</p>
          <p className="text-3xl font-bold tabular-nums">{state}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            plain += 1; // changes this render's variable only
          }}
        >
          plain + 1
        </button>
        <button
          className={btn}
          onClick={() => {
            ref.current += 1; // changes the box, nothing re-renders
          }}
        >
          ref + 1
        </button>
        <button className={btn} onClick={() => setState((n) => n + 1)}>
          state + 1
        </button>
        <button className={btn} onClick={() => setRerender((n) => n + 1)}>
          Just re-render
        </button>
      </div>
      <p className="text-sm text-slate-600">rendered {renders.current} times.</p>
      <p className="text-sm text-slate-600">
        Click "ref + 1" three times: the screen still says 0, because nothing re-rendered. Now click "Just re-render": it jumps to 3. The plain variable is 0 after every render, and state updates the screen at once.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 3. Remember the previous value (a very common use).
//
//    The effect runs AFTER the render, so while the component is rendering, previous.current still holds
//    the value from the render before. Then the effect stores the current value for next time.
// ---------------------------------------------------------------------------------------------
function PreviousValue() {
  const [value, setValue] = useState(0);
  const previous = useRef<number | undefined>(undefined);

  useEffect(() => {
    previous.current = value; // after this render, remember it
  });

  return (
    <section className={section}>
      <h2 className="font-semibold">3. Remember the previous value</h2>
      <p className="text-lg">
        now: <b className="tabular-nums">{value}</b>, before: <b className="tabular-nums">{previous.current ?? "-"}</b>
      </p>
      <div className="flex gap-2">
        <button className={btn} onClick={() => setValue((n) => n + 1)}>
          +1
        </button>
        <button className={btn} onClick={() => setValue((n) => n + 10)}>
          +10
        </button>
      </div>
      <p className="text-sm text-slate-600">Storing it in a ref (not state) means saving it does not cause another render.</p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
export function UseRef() {
  return (
    <div className="grid gap-4">
      <FocusInput />
      <RefVsState />
      <PreviousValue />
    </div>
  );
}
