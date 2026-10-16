import { useState } from "react";

interface Person {
  id: string;
  name: string;
}

const START: Person[] = [
  { id: "asha", name: "Asha" },
  { id: "ravi", name: "Ravi" },
  { id: "meena", name: "Meena" },
];

// One row is one component instance. The tag is made when the instance mounts, so it shows whether React
// reused the instance (same tag) or built a new one (new tag). The typed text lives in the input's DOM node.
function Row({ name }: { name: string }) {
  const [tag] = useState(() => Math.random().toString(36).slice(2, 5));
  return (
    <li className="flex items-center gap-2">
      <span className="w-16 shrink-0 font-medium">{name}</span>
      <input className="min-w-0 flex-1 rounded-md border px-2 py-1" placeholder="type here" aria-label={`Note for ${name}`} />
      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600" title="Component instance">
        #{tag}
      </span>
    </li>
  );
}

function Panel({ title, note, tone, children }: { title: string; note: string; tone: "bad" | "good"; children: React.ReactNode }) {
  return (
    <section className={`rounded-lg border p-3 ${tone === "bad" ? "border-red-200 bg-red-50/40" : "border-green-200 bg-green-50/40"}`}>
      <h2 className="font-semibold">{title}</h2>
      <p className="mb-3 text-xs text-slate-600">{note}</p>
      <ul className="space-y-2">{children}</ul>
    </section>
  );
}

// Two lists with the same data. Only the key differs, and so does what React does when the first person is removed.
export function ListKeys() {
  const [people, setPeople] = useState(START);
  const [added, setAdded] = useState(0);
  const [run, setRun] = useState(0); // changing it remounts both lists: a clean start

  const reset = () => {
    setPeople(START);
    setAdded(0);
    setRun((r) => r + 1);
  };

  return (
    <div className="space-y-4">
      <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-700">
        <li>Type a word in the first input of each list (next to Asha).</li>
        <li>
          Press <b>Remove first</b>.
        </li>
        <li>Look at which row still holds your word, and at the #instance tags.</li>
      </ol>

      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-500 disabled:opacity-50"
          disabled={people.length === 0}
          onClick={() => setPeople((p) => p.slice(1))}
        >
          Remove first
        </button>
        <button
          className="rounded-md border px-3 py-1.5 hover:bg-slate-100"
          onClick={() => {
            setPeople((p) => [{ id: `new-${added + 1}`, name: `New ${added + 1}` }, ...p]);
            setAdded((n) => n + 1);
          }}
        >
          Add at the top
        </button>
        <button className="rounded-md border px-3 py-1.5 hover:bg-slate-100" onClick={reset}>
          Reset
        </button>
      </div>

      <div key={run} className="grid gap-4 md:grid-cols-2">
        <Panel title="key = index" note="React matches rows by position, so the instance and the typed text stay at the position." tone="bad">
          {people.map((p, i) => (
            <Row key={i} name={p.name} />
          ))}
        </Panel>
        <Panel title="key = person.id" note="React matches rows by identity, so the instance and the typed text leave with the person." tone="good">
          {people.map((p) => (
            <Row key={p.id} name={p.name} />
          ))}
        </Panel>
      </div>
    </div>
  );
}
