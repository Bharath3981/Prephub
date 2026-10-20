import { memo, useCallback, useRef, useState } from "react";

const btn = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500";

// ---------------------------------------------------------------------------------------------
// The child. memo() means: "do not re-render me if my props are the same as last time".
// It counts how many times it has rendered.
// ---------------------------------------------------------------------------------------------
const SaveButton = memo(function SaveButton({ onSave }: { onSave: () => void }) {
  const renders = useRef(0);
  renders.current += 1;
  return (
    <div className="flex items-center gap-3">
      <button className={btn} onClick={onSave}>
        Save
      </button>
      <span className="text-sm text-slate-600">
        button rendered <b>{renders.current}</b> times
      </span>
    </div>
  );
});

// ---------------------------------------------------------------------------------------------
// 1. WITHOUT useCallback. Every render of the parent creates a NEW onSave function.
//    A new function is a different prop, so memo() cannot skip the child.
// ---------------------------------------------------------------------------------------------
function WithoutUseCallback() {
  const [text, setText] = useState("");

  const onSave = () => alert("saved");

  return (
    <div className="space-y-3">
      <input className="w-full rounded-md border px-3 py-1.5 text-sm" placeholder="Type here..." value={text} onChange={(e) => setText(e.target.value)} />
      <SaveButton onSave={onSave} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// 2. WITH useCallback. React gives back the SAME function every time (the dependency list is
//    empty, so it never changes). The prop is the same, so memo() skips the child.
// ---------------------------------------------------------------------------------------------
function WithUseCallback() {
  const [text, setText] = useState("");

  const onSave = useCallback(() => alert("saved"), []);

  return (
    <div className="space-y-3">
      <input className="w-full rounded-md border px-3 py-1.5 text-sm" placeholder="Type here..." value={text} onChange={(e) => setText(e.target.value)} />
      <SaveButton onSave={onSave} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
export function UseCallback() {
  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">The idea</h2>
        <p className="text-sm text-slate-700">
          Every time a component renders, the functions written inside it are created again, so they are <b>new</b> functions even if the code is
          the same. <code>useCallback(fn, deps)</code> remembers the function and gives back the same one until a value in <code>deps</code>{" "}
          changes. It only matters when the function goes to a child wrapped in <code>memo</code>, which compares props.
        </p>
      </section>

      <section className={section}>
        <h2 className="font-semibold">1. Without useCallback</h2>
        <p className="text-sm text-slate-600">Type in the box: the Save button renders again on every key, although nothing about it changed.</p>
        <WithoutUseCallback />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. With useCallback</h2>
        <p className="text-sm text-slate-600">Type in the box: the Save button count stays the same, because it gets the same function.</p>
        <WithUseCallback />
      </section>
    </div>
  );
}
