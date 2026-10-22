import { memo, useCallback, useRef, useState, type ReactNode } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";

// Counts how many times a component rendered. (In development Strict Mode renders twice with the same props object,
// so a new props object is counted once. A ref written during render is only OK for a demo like this.)
function useRenderCount(props: object) {
  const count = useRef(0);
  const last = useRef<object | undefined>(undefined);
  if (last.current !== props) {
    last.current = props;
    count.current += 1;
  }
  return count.current;
}

// The child. It shows how many times it rendered.
function Child(props: { onSave: () => void }) {
  const renders = useRenderCount(props);
  return (
    <div className="flex items-center justify-between">
      <button className={btn} onClick={props.onSave}>
        Save
      </button>
      <span className="text-sm">
        rendered <b className="text-2xl text-indigo-600">{renders}</b> times
      </span>
    </div>
  );
}

// The SAME child, wrapped in React.memo: React skips it when none of its props changed.
const MemoChild = memo(Child);

function Box({ title, children, note }: { title: string; children: ReactNode; note: string }) {
  return (
    <section className="space-y-2 rounded-lg border border-slate-200 p-4">
      <h2 className="font-semibold">{title}</h2>
      {children}
      <p className="text-sm text-slate-600">{note}</p>
    </section>
  );
}

export function UseCallbackMemo() {
  const [text, setText] = useState("");

  const newEveryTime = () => alert("saved"); // a new function on every render
  const sameEveryTime = useCallback(() => alert("saved"), []); // the same function on every render

  return (
    <div className="space-y-4">
      <input className="w-full rounded-md border px-3 py-1.5 text-sm" placeholder="Type here. Every keystroke re-renders the parent." value={text} onChange={(e) => setText(e.target.value)} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Box title="A. No memo, new function" note="Re-renders on every keystroke.">
          <Child onSave={newEveryTime} />
        </Box>
        <Box title="B. No memo, useCallback" note="Still re-renders: nothing checks the props, so useCallback gains nothing.">
          <Child onSave={sameEveryTime} />
        </Box>
        <Box title="C. memo, new function" note="Still re-renders: the function is new each time, so the props always look changed.">
          <MemoChild onSave={newEveryTime} />
        </Box>
        <Box title="D. memo + useCallback" note="Skipped: memo checks the props and the function is the same, so nothing changed.">
          <MemoChild onSave={sameEveryTime} />
        </Box>
      </div>

      <p className="text-sm text-slate-700">
        <b>memo</b> skips the render. <b>useCallback</b> only keeps the function the same so that memo can see "nothing changed". You need both.
      </p>
    </div>
  );
}
