import { memo, useDeferredValue, useRef, useState, type RefObject } from "react";

// useDeferredValue: a copy of a value that is allowed to be one step behind.
// Nothing here is slow. Two identical small components show the same thing: one gets `text`, the other gets `deferredText`.
// The list at the bottom writes down, in order, what React ran.

type Events = RefObject<string[]>;

// A small component that only shows the value it receives. memo: it renders only when its `value` is different from last time.
const ShowValue = memo(function ShowValue({ title, value, events }: { title: string; value: string; events: Events }) {
  const renders = useRef(0);
  renders.current += 1; // a demo trick: count how many times this component rendered
  events.current.push(`${title} rendered with "${value}"`);
  return (
    <div className="rounded-md border p-3 text-sm">
      <p className="font-semibold">{title}</p>
      <p>
        Value I received: <b>{value || "(empty)"}</b>
      </p>
      <p>
        I have rendered <b>{renders.current}</b> times
      </p>
    </div>
  );
});

// The list of what happened. It is NOT memo and it comes last in the page, so it renders after the two components above and sees what they wrote.
function EventLog({ events }: { events: Events }) {
  const shown = events.current.slice(-10);
  const firstNumber = events.current.length - shown.length + 1;
  return (
    <ol className="space-y-0.5 rounded-md border bg-white p-2 font-mono text-xs" start={firstNumber}>
      {shown.map((line, i) => (
        <li key={firstNumber + i} className={`list-inside list-decimal ${line.startsWith("Parent") ? "font-semibold text-indigo-700" : ""}`}>
          {line}
        </li>
      ))}
    </ol>
  );
}

export function UseDeferredValue() {
  const [text, setText] = useState("");
  const deferredText = useDeferredValue(text); // the copy: it may be one step behind `text`
  const [run, setRun] = useState(0); // Reset changes it, so both small components start again from zero

  const events = useRef<string[]>([]);
  events.current.push(`Parent function ran: text = "${text}", deferredText = "${deferredText}"`);
  console.log("Parent function ran with:", { text, deferredText });

  return (
    <div className="space-y-4">
      <div className="space-y-2 text-sm text-slate-700">
        <p>
          <code>const deferredText = useDeferredValue(text)</code>
        </p>
        <p>
          <code>text</code> changes as soon as you type. <code>deferredText</code> is a copy of it that is allowed to be <b>one step behind</b>. Below, one small component shows{" "}
          <code>text</code> and another shows <code>deferredText</code>.
        </p>
      </div>

      <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        <p className="font-semibold">Try it</p>
        <ol className="mt-1 list-decimal space-y-0.5 pl-5">
          <li>
            Type <b>one letter</b>.
          </li>
          <li>
            Read the list at the bottom, in order. The <b>Parent</b> function runs <b>twice</b> (blue lines): first with the old <code>deferredText</code>, then with the new one.
          </li>
          <li>
            The first component renders in the first run. The second component is skipped in the first run (its value did not change yet) and renders in the second run. Each component renders{" "}
            <b>once</b> per letter.
          </li>
        </ol>
      </div>

      <div className="flex items-center gap-2">
        <input className="w-72 rounded-md border px-2 py-1.5" placeholder="Type here..." aria-label="Type here" value={text} onChange={(e) => setText(e.target.value)} />
        <button
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-50"
          onClick={() => {
            events.current = [];
            setRun((r) => r + 1);
            setText("");
          }}
        >
          Reset
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <ShowValue key={`a${run}`} title="Component with the normal text" value={text} events={events} />
        <ShowValue key={`b${run}`} title="Component with the deferred text" value={deferredText} events={events} />
      </div>

      <div>
        <p className="mb-1 text-sm font-semibold">What React ran, in order (the last 10 lines)</p>
        <EventLog events={events} />
      </div>

      <div className="space-y-1 rounded-md border border-slate-200 p-3 text-sm text-slate-700">
        <p className="font-semibold">Why this matters</p>
        <p>
          The deferred component is always one step behind, and React renders it after the first run is on the screen. If that component were slow, your typing would not wait for it. For a real slow
          case with timings, see the examples <b>Slow table 1 to 4</b>.
        </p>
      </div>
    </div>
  );
}
