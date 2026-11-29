/**
 * The JavaScript environment. This file is the whole "runtime": a plain Web Worker, with no page, no framework and
 * no PrepHub code in it. The user's code is run here with `AsyncFunction` (so top-level `await` works).
 *
 * Every console call is (1) passed to the worker's native console, so the browser DevTools shows it, and (2) sent to
 * the page as real values (structured clone), where the Eruda console panel renders them as expandable objects.
 * Functions and symbols cannot be cloned, so they are replaced by readable text first (see `plain`).
 *
 * Network access is switched off on purpose (best effort): the playground is for the language, not for calling sites.
 */
export {}; // makes this file a module, so its names (such as `fail`) cannot clash with globals like Jest's
const g = globalThis as unknown as Record<string, any>;
const native = g.console as Console;
const post = (m: unknown) => (g as unknown as Worker).postMessage(m);

const MAX_CALLS = 500;
let calls = 0;

let userLines = Infinity; // number of lines in the user's program; frames beyond it belong to our wrapper

const errText = (e: Error) =>
  String(e.stack || `${e.name}: ${e.message}`)
    .split("\n")
    .filter((l, i) => {
      if (i === 0) return true;
      if (/<anonymous>|eval at|onmessage|worker/.test(l)) return false;
      const m = /main\.js:(\d+):/.exec(l);
      return !m || Number(m[1]) <= userLines;
    })
    .join("\n");

/** A structured-clone-safe copy of any value: keeps objects, arrays, Map, Set, Date, Error and cycles. */
function plain(v: any, depth = 0, seen = new WeakMap<object, unknown>()): unknown {
  switch (typeof v) {
    case "function": {
      const src = Function.prototype.toString.call(v);
      return /^class[\s{]/.test(src) ? `[class ${v.name || "(anonymous)"}]` : `ƒ ${v.name || "(anonymous)"}()`;
    }
    case "symbol":
      return v.toString();
    case "bigint":
      return v;
    case "object":
      break;
    default:
      return v;
  }
  if (v === null) return null;
  if (seen.has(v)) return seen.get(v);
  if (depth > 8) return "[Object]";
  // Errors are sent as their stack text, the way DevTools prints them (a cloned Error shows as an empty object).
  if (v instanceof Error) return errText(v);
  if (v instanceof Date || v instanceof RegExp) return v;
  if (v instanceof Promise) return "Promise { <pending or settled> }";
  if (v instanceof Map) {
    const m = new Map();
    seen.set(v, m);
    for (const [k, x] of v) m.set(plain(k, depth + 1, seen), plain(x, depth + 1, seen));
    return m;
  }
  if (v instanceof Set) {
    const s = new Set();
    seen.set(v, s);
    for (const x of v) s.add(plain(x, depth + 1, seen));
    return s;
  }
  if (Array.isArray(v)) {
    const a: unknown[] = [];
    seen.set(v, a);
    for (const x of v.slice(0, 1000)) a.push(plain(x, depth + 1, seen));
    return a;
  }
  const o: Record<string, unknown> = {};
  seen.set(v, o);
  for (const k of Object.keys(v)) {
    try {
      o[k] = plain(v[k], depth + 1, seen);
    } catch {
      o[k] = "[Getter threw]";
    }
  }
  return o;
}

type Method = "log" | "info" | "warn" | "error" | "debug" | "table" | "dir" | "trace" | "group" | "groupEnd" | "clear" | "assert";

function send(method: Method, args: unknown[]) {
  if (calls >= MAX_CALLS) return;
  calls++;
  post({ type: "console", method, args: args.map((a) => plain(a)) });
  if (calls === MAX_CALLS) post({ type: "console", method: "warn", args: [`Output stopped after ${MAX_CALLS} calls.`] });
}

const forward =
  (method: Method) =>
  (...a: unknown[]) => {
    (native as any)[method]?.(...a);
    send(method, a);
  };

const counts: Record<string, number> = {};
const timers: Record<string, number> = {};
g.console = {
  log: forward("log"),
  info: forward("info"),
  warn: forward("warn"),
  error: forward("error"),
  debug: forward("debug"),
  dir: forward("dir"),
  trace: forward("trace"),
  table: forward("table"),
  assert: forward("assert"),
  clear: forward("clear"),
  group: forward("group"),
  groupCollapsed: forward("group"),
  groupEnd: forward("groupEnd"),
  count: (l = "default") => {
    counts[l] = (counts[l] || 0) + 1;
    forward("log")(`${l}: ${counts[l]}`);
  },
  time: (l = "default") => {
    timers[l] = performance.now();
  },
  timeEnd: (l = "default") => {
    if (l in timers) forward("log")(`${l}: ${(performance.now() - timers[l]).toFixed(1)} ms`);
  },
};

for (const name of ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts"]) {
  try {
    g[name] = function () {
      throw new Error(`${name} is disabled in the playground`);
    };
  } catch {
    /* some globals cannot be replaced */
  }
}

// Track timers so we know when the program has really finished (nothing left to wait for).
const realSetTimeout = g.setTimeout.bind(g) as typeof setTimeout;
const realSetInterval = g.setInterval.bind(g) as typeof setInterval;
const realClear = g.clearTimeout.bind(g) as typeof clearTimeout;
const live = new Set<unknown>();
g.setTimeout = (fn: unknown, ms?: number, ...a: unknown[]) => {
  const id: unknown = realSetTimeout(() => {
    live.delete(id);
    if (typeof fn === "function") fn(...a);
  }, ms);
  live.add(id);
  return id;
};
g.setInterval = (fn: unknown, ms?: number, ...a: unknown[]) => {
  const id: unknown = realSetInterval(() => {
    if (typeof fn === "function") fn(...a);
  }, ms);
  live.add(id);
  return id;
};
g.clearTimeout = g.clearInterval = (id: any) => {
  live.delete(id);
  realClear(id);
};

const fail = (prefix: string, err: unknown) => {
  const text = prefix + (err instanceof Error ? errText(err) : String(err));
  native.error(text);
  send("error", [text]);
};
self.addEventListener("unhandledrejection", (e) => {
  fail("Uncaught (in promise) ", (e as PromiseRejectionEvent).reason);
  e.preventDefault();
});
self.addEventListener("error", (e) => {
  fail("Uncaught ", new Error((e as ErrorEvent).message));
  e.preventDefault();
});

self.onmessage = async (e: MessageEvent<{ code: string; debug: boolean }>) => {
  const started = performance.now();
  try {
    // The program is evaluated as `main.js` (sourceURL), so the browser DevTools lists it under Sources for this
    // worker thread, where breakpoints, stepping, the call stack and scope variables work. The wrapper opens on the
    // SAME line as the user's first line, so line numbers match the editor. Top-level await works (async arrow).
    // Debug mode adds a `debugger;` statement first: with DevTools open the program pauses before the first line.
    userLines = e.data.code.split("\n").length;
    // A leading "use strict" must stay the first statement or it stops being a directive, so the debugger statement
    // goes after it.
    const directive = /^(\s*(?:\/\/[^\n]*\n\s*)*["']use strict["'];?)/.exec(e.data.code);
    const head = directive ? directive[1] : "";
    const body = e.data.code.slice(head.length);
    const program = `(async () => {${head}${e.data.debug ? " debugger; " : ""}${body}\n})()\n//# sourceURL=main.js`;
    await (0, eval)(program);
  } catch (err) {
    fail("Uncaught ", err);
  }
  const check = () => (live.size === 0 ? post({ type: "done", ms: performance.now() - started }) : realSetTimeout(check, 10));
  realSetTimeout(check, 0);
};
