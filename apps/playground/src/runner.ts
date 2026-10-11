export interface Handlers {
  /** A console call from the user's code: `method` is log, warn, error, table, group, clear, ... */
  onConsole: (method: string, args: unknown[]) => void;
  onDone: (info: { ms: number; timedOut: boolean }) => void;
}

export const TIME_LIMIT_MS = 5000;

/**
 * Starts a fresh worker for every run (so nothing leaks from one run to the next) and returns a stop function.
 * The worker is terminated after TIME_LIMIT_MS, which also stops an endless `while (true)` loop.
 * In debug mode there is NO limit: a program paused on a breakpoint cannot tell the page it is paused, so a limit would
 * kill it while you are looking at it. Use Stop to end a debug run.
 */
export function run(code: string, h: Handlers, debug = false): () => void {
  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const startedAt = performance.now();
  let finished = false;

  const finish = (timedOut: boolean) => {
    if (finished) return;
    finished = true;
    if (limit !== undefined) clearTimeout(limit);
    worker.terminate();
    h.onDone({ ms: Math.round(performance.now() - startedAt), timedOut });
  };
  const limit = debug ? undefined : setTimeout(() => {
    h.onConsole("error", [`Stopped after ${TIME_LIMIT_MS / 1000} s. The code is still running (an endless loop, a setInterval that is never cleared, or a promise that never settles).`]);
    finish(true);
  }, TIME_LIMIT_MS);

  worker.onmessage = (e: MessageEvent<{ type: string; method?: string; args?: unknown[] }>) => {
    const m = e.data;
    if (m.type === "console") h.onConsole(m.method ?? "log", m.args ?? []);
    else if (m.type === "done") finish(false);
  };
  worker.onerror = (e) => {
    h.onConsole("error", [e.message || "The worker failed to start."]);
    finish(false);
  };
  worker.postMessage({ code, debug });
  return () => finish(false);
}
