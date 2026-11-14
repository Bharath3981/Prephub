import { memo, useState, useTransition } from "react";

// INP (Interaction to Next Paint) = how long after a click or a key press the screen shows the result.
// Measure it in Chrome DevTools: Performance tab > record > type in a box or click a button > stop > look at the "Interactions" track.
//
// Both panels have a text box, a line that prints what you typed, a button, and a list of 200 rows that shows the text.
// Every row takes 2 ms to render on purpose, so the whole list takes about 400 ms.
//   1. Without transition: typing changes the state that the list also uses, so every key press renders all 200 rows before the screen updates.
//      The box and the printed text both lag.
//   2. With transition:    typing changes the text state at once (the box and the printed text), and the list gets its text inside
//      startTransition. React paints the typed text first and renders the list afterwards.

// Waits for the given milliseconds, to make a row slow to render.
function burn(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // wait
  }
}

function SlowRow({ index, list, text }: { index: number; list: "A" | "B"; text: string }) {
  burn(2);
  return (
    <li className="text-xs">
      Row {index + 1}: list {list} {text}
    </li>
  );
}

// memo: when list and text have not changed, React skips this whole list.
const SlowList = memo(function SlowList({ list, text }: { list: "A" | "B"; text: string }) {
  return (
    <ul className="max-h-32 overflow-auto rounded-md border border-slate-200 p-2">
      {Array.from({ length: 200 }, (_, i) => (
        <SlowRow key={i} index={i} list={list} text={text} />
      ))}
    </ul>
  );
});

const input = "w-full rounded-md border border-slate-300 px-2 py-1";
const button = "rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500";

function PanelWithoutTransition() {
  const [text, setText] = useState("");
  const [list, setList] = useState<"A" | "B">("A");

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">1. Without transition</h3>
      <input className={input} placeholder="Type here" value={text} onChange={(e) => setText(e.target.value)} />
      <p className="text-sm">You typed: {text}</p>
      <button className={button} onClick={() => setList(list === "A" ? "B" : "A")}>
        Switch list
      </button>
      <SlowList list={list} text={text} />
    </div>
  );
}

function PanelWithTransition() {
  const [text, setText] = useState(""); // urgent: the box and the printed text
  const [listText, setListText] = useState(""); // not urgent: the text the slow list shows
  const [list, setList] = useState<"A" | "B">("A");
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-4">
      <h3 className="font-semibold">2. With transition</h3>
      <input
        className={input}
        placeholder="Type here"
        value={text}
        onChange={(e) => {
          setText(e.target.value); // the input must always be urgent
          startTransition(() => setListText(e.target.value)); // the slow list can catch up later
        }}
      />
      <p className="text-sm">You typed: {text}</p>
      <button className={button} onClick={() => startTransition(() => setList(list === "A" ? "B" : "A"))}>
        {isPending ? "Updating..." : "Switch list"}
      </button>
      <SlowList list={list} text={listText} />
    </div>
  );
}

export function InpDemo() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Type a few letters quickly in each box, and click each button. Then open Chrome DevTools, Performance tab, record, type or click, stop, and
        compare the Interactions track of the two panels.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <PanelWithoutTransition />
        <PanelWithTransition />
      </div>
    </div>
  );
}
