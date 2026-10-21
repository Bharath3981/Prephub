import { useCallback, useEffect, useRef, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";
const DELAY = 500; // milliseconds of quiet before we search

// ---------------------------------------------------------------------------------------------
// A fake "server". It takes 300 ms to answer, like a real request, and finds the words that
// contain the text. Every call to it is one request.
// ---------------------------------------------------------------------------------------------
const WORDS = [
  "react", "reactive", "reducer", "redux", "ref", "render", "router", "remix", "rollup", "recoil",
  "state", "store", "suspense", "signal", "server", "scheduler", "strict mode", "selector",
  "effect", "event", "element", "error boundary", "hook", "hydration", "memo", "props", "portal", "context",
];
function fakeSearch(query: string): Promise<string[]> {
  return new Promise((resolve) => setTimeout(() => resolve(WORDS.filter((w) => w.includes(query.toLowerCase()))), 300));
}

// ---------------------------------------------------------------------------------------------
// The screen part, shared by the three versions below, so the only thing that differs is HOW the
// search is triggered. It shows what you typed, what was really sent, and the answer.
// ---------------------------------------------------------------------------------------------
function SearchView(props: { title: string; note: string; text: string; onText: (text: string) => void; keystrokes: number; sent: string[]; results: string[]; onReset: () => void }) {
  const { title, note, text, onText, keystrokes, sent, results, onReset } = props;
  return (
    <section className={section}>
      <h2 className="font-semibold">{title}</h2>
      <div className="flex gap-2">
        <input className="w-full rounded-md border px-3 py-1.5 text-sm" placeholder='Type "react" quickly...' value={text} onChange={(e) => onText(e.target.value)} />
        <button className={btn} onClick={onReset}>
          Reset
        </button>
      </div>
      <div className="flex gap-6">
        <div>
          <p className="text-xs text-slate-500">keystrokes</p>
          <p className="text-2xl font-bold tabular-nums">{keystrokes}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">requests sent</p>
          <p className="text-2xl font-bold tabular-nums text-indigo-600">{sent.length}</p>
        </div>
      </div>
      <p className="text-sm text-slate-600">
        sent: {sent.length === 0 ? "nothing yet" : sent.map((q, i) => (
          <code key={i} className="mr-1 rounded bg-slate-100 px-1.5 py-0.5">
            {q}
          </code>
        ))}
      </p>
      <p className="text-sm">
        results: <span className="text-slate-600">{results.length === 0 ? "none" : results.join(", ")}</span>
      </p>
      <p className="text-sm text-slate-600">{note}</p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 1. WITHOUT debounce. A request on every keystroke.
//    Typing "react" sends "r", "re", "rea", "reac", "react": five requests, and four of them are
//    thrown away the moment the next letter arrives. On a real server that is wasted load, and
//    the answers may even come back out of order.
// ---------------------------------------------------------------------------------------------
function NoDebounce() {
  const [text, setText] = useState("");
  const [keystrokes, setKeystrokes] = useState(0);
  const [sent, setSent] = useState<string[]>([]);
  const [results, setResults] = useState<string[]>([]);

  function onText(value: string) {
    setText(value);
    setKeystrokes((n) => n + 1);
    if (!value) return setResults([]);
    setSent((s) => [...s, value]); // one request per keystroke
    fakeSearch(value).then(setResults);
  }

  return (
    <SearchView
      title="1. No debounce: a request for every keystroke"
      note="Every letter is a request. Most of them are useless as soon as the next letter is typed."
      text={text}
      onText={onText}
      keystrokes={keystrokes}
      sent={sent}
      results={results}
      onReset={() => {
        setText("");
        setKeystrokes(0);
        setSent([]);
        setResults([]);
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// 2. DEBOUNCED VALUE. A hook that returns the value only after it stopped changing.
//
//    useDebouncedValue(text, 500): every time `text` changes, the effect cancels the old timer
//    (cleanup) and starts a new one. Only when 500 ms pass with no typing does the timer fire and
//    the debounced value changes. The search effect depends on the DEBOUNCED value, so it runs once
//    per pause, not once per keystroke.
// ---------------------------------------------------------------------------------------------
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // typing again cancels the timer that is waiting
  }, [value, delay]);
  return debounced;
}

function WithDebouncedValue() {
  const [text, setText] = useState("");
  const [keystrokes, setKeystrokes] = useState(0);
  const [sent, setSent] = useState<string[]>([]);
  const [results, setResults] = useState<string[]>([]);
  const debounced = useDebouncedValue(text, DELAY);

  // Runs only when the debounced value changes (after a pause in typing).
  useEffect(() => {
    if (!debounced) {
      setResults([]);
      return;
    }
    setSent((s) => [...s, debounced]);
    let ignore = false; // if the debounced value changes again, ignore the old answer
    fakeSearch(debounced).then((r) => {
      if (!ignore) setResults(r);
    });
    return () => {
      ignore = true;
    };
  }, [debounced]);

  return (
    <SearchView
      title="2. Debounced value: useDebouncedValue(text, 500)"
      note="The search effect depends on the debounced value, so it runs once after you stop typing. The cleanup also ignores an old answer."
      text={text}
      onText={(value) => {
        setText(value);
        setKeystrokes((n) => n + 1);
      }}
      keystrokes={keystrokes}
      sent={sent}
      results={results}
      onReset={() => {
        setText("");
        setKeystrokes(0);
        setSent([]);
        setResults([]);
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// 3. DEBOUNCED CALLBACK. The same idea, but for a function you call from an event handler.
//
//    useDebouncedCallback(fn, 500) returns a function. Each call cancels the waiting timer and
//    starts a new one, so `fn` runs only after 500 ms without a new call. Two details matter:
//     - the timer lives in a ref, because it must survive re-renders and must not cause one;
//     - `fn` is kept in a ref too, so the timer always calls the LATEST fn (no stale closure).
// ---------------------------------------------------------------------------------------------
function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, delay: number) {
  const fnRef = useRef(fn);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    fnRef.current = fn; // always the newest function
  });
  useEffect(() => () => clearTimeout(timer.current), []); // when the component leaves, cancel the pending call

  return useCallback(
    (...args: A) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => fnRef.current(...args), delay);
    },
    [delay],
  );
}

function WithDebouncedCallback() {
  const [text, setText] = useState("");
  const [keystrokes, setKeystrokes] = useState(0);
  const [sent, setSent] = useState<string[]>([]);
  const [results, setResults] = useState<string[]>([]);

  const search = useDebouncedCallback((query: string) => {
    if (!query) return setResults([]);
    setSent((s) => [...s, query]);
    fakeSearch(query).then(setResults);
  }, DELAY);

  return (
    <SearchView
      title="3. Debounced callback: useDebouncedCallback(search, 500)"
      note="The input updates at once (the text is state). Only the search call is delayed, from the event handler."
      text={text}
      onText={(value) => {
        setText(value); // the box must follow your typing immediately
        setKeystrokes((n) => n + 1);
        search(value); // the request waits for a pause
      }}
      keystrokes={keystrokes}
      sent={sent}
      results={results}
      onReset={() => {
        setText("");
        setKeystrokes(0);
        setSent([]);
        setResults([]);
      }}
    />
  );
}

// ---------------------------------------------------------------------------------------------
export function Debounce() {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        Type <b>react</b> quickly in each box, then compare "keystrokes" with "requests sent". Debounce means: wait until the user stops typing for {DELAY} ms, then act once.
      </p>
      <NoDebounce />
      <WithDebouncedValue />
      <WithDebouncedCallback />
    </div>
  );
}
