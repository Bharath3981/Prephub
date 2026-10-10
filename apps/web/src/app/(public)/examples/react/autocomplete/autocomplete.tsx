"use client";

import { useEffect, useId, useRef, useState } from "react";
import { searchCountries } from "./api";

/** Returns `value` after it has stopped changing for `delay` ms. With `enabled` false it follows the value immediately. */
function useDebouncedValue<T>(value: T, delay: number, enabled: boolean): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    if (!enabled) {
      setDebounced(value);
      return;
    }
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // a new keystroke cancels the pending update
  }, [value, delay, enabled]);
  return debounced;
}

type Status = "idle" | "loading" | "error" | "done";

export function Autocomplete() {
  const [text, setText] = useState("");
  const [useDebounce, setUseDebounce] = useState(true);
  const [cancelStale, setCancelStale] = useState(true);
  const [results, setResults] = useState<string[]>([]);
  const [shownFor, setShownFor] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [stats, setStats] = useState({ keystrokes: 0, requests: 0, dropped: 0 });
  const [retry, setRetry] = useState(0);
  const query = useDebouncedValue(text.trim(), 300, useDebounce);
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const skipSearch = useRef(false);

  useEffect(() => {
    if (skipSearch.current) {
      skipSearch.current = false; // the text was just filled from a chosen option: do not search again
      return;
    }
    if (query.length === 0) {
      setResults([]);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    setStatus("loading");
    setStats((s) => ({ ...s, requests: s.requests + 1 }));
    searchCountries(query, controller.signal)
      .then((found) => {
        setResults(found);
        setShownFor(query);
        setStatus("done");
        setActive(-1);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          setStats((s) => ({ ...s, dropped: s.dropped + 1 }));
          return; // a newer query replaced this one
        }
        setStatus("error");
      });
    return () => {
      if (cancelStale) controller.abort(); // cleanup: cancel the request of the previous query
    };
  }, [query, cancelStale, retry]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  function choose(name: string) {
    skipSearch.current = true;
    setText(name);
    setOpen(false);
    setActive(-1);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (results.length === 0 ? -1 : (i + 1) % results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (results.length === 0 ? -1 : (i <= 0 ? results.length - 1 : i - 1)));
    } else if (e.key === "Enter" && open && active >= 0) {
      e.preventDefault();
      choose(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showList = open && text.trim().length > 0;
  const mismatch = status === "done" && shownFor !== text.trim() && !useDebounce;

  return (
    <div className="space-y-4">
      <div ref={boxRef} className="relative max-w-md">
        <label htmlFor={`${listId}-input`} className="mb-1 block text-sm font-medium">
          Country
        </label>
        <input
          id={`${listId}-input`}
          data-testid="ac-input"
          value={text}
          autoComplete="off"
          placeholder="Type, for example: uni"
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
            setStats((s) => ({ ...s, keystrokes: s.keystrokes + 1 }));
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-base"
        />
        {showList && (
          <ul id={listId} role="listbox" aria-label="Countries" className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-border bg-surface shadow-md">
            {status === "loading" && <li className="px-3 py-2 text-sm text-muted">Searching…</li>}
            {status === "error" && (
              <li className="px-3 py-2 text-sm text-danger">
                Something went wrong.{" "}
                <button type="button" className="underline" onClick={() => setRetry((n) => n + 1)}>
                  Retry
                </button>
              </li>
            )}
            {status === "done" && results.length === 0 && <li className="px-3 py-2 text-sm text-muted">No matches</li>}
            {status !== "error" &&
              results.map((name, i) => (
                <li
                  key={name}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(name)}
                  className={i === active ? "cursor-pointer bg-accent-soft px-3 py-2 text-sm" : "cursor-pointer px-3 py-2 text-sm"}
                >
                  {name}
                </li>
              ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" data-testid="ac-debounce" checked={useDebounce} onChange={(e) => setUseDebounce(e.target.checked)} />
          Debounce (300 ms)
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" data-testid="ac-cancel" checked={cancelStale} onChange={(e) => setCancelStale(e.target.checked)} />
          Cancel stale requests
        </label>
      </div>

      <dl className="grid max-w-md grid-cols-3 gap-3 text-sm" aria-live="polite">
        <div className="rounded-lg border border-border bg-surface p-3">
          <dt className="text-muted">Keystrokes</dt>
          <dd className="text-xl font-semibold" data-testid="ac-keys">{stats.keystrokes}</dd>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <dt className="text-muted">Requests sent</dt>
          <dd className="text-xl font-semibold" data-testid="ac-requests">{stats.requests}</dd>
        </div>
        <div className="rounded-lg border border-border bg-surface p-3">
          <dt className="text-muted">Cancelled</dt>
          <dd className="text-xl font-semibold" data-testid="ac-dropped">{stats.dropped}</dd>
        </div>
      </dl>
      <p className="text-sm text-muted" data-testid="ac-shown">
        Results shown for: <strong className="text-foreground">{shownFor || "nothing yet"}</strong>
        {mismatch && <span className="ml-2 rounded-md bg-danger-soft px-2 py-0.5 text-danger">stale: you typed &quot;{text.trim()}&quot;</span>}
      </p>
    </div>
  );
}
