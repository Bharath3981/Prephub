import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";

// ---------------------------------------------------------------------------------------------------------------
// 1. The boundary. It has to be a CLASS: React unwinds to the nearest component that declares
//    getDerivedStateFromError / componentDidCatch, and there is no hook that does the same.
// ---------------------------------------------------------------------------------------------------------------
interface BoundaryProps {
  children: ReactNode;
  fallback: (error: Error, reset: () => void) => ReactNode;
  /** When one of these values changes, the error is cleared by itself (for example the selected user or the URL). */
  resetKeys?: unknown[];
  onError?: (error: Error, info: ErrorInfo) => void;
}

class ErrorBoundary extends Component<BoundaryProps, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error }; // render phase: the next render shows the fallback
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info); // commit phase: the place to report to a monitoring service
  }

  componentDidUpdate(prev: BoundaryProps, prevState: { error: Error | null }) {
    const a = prev.resetKeys ?? [];
    const b = this.props.resetKeys ?? [];
    // Reset only if the boundary was ALREADY showing an error before this update. If the new key is what caused the
    // error (user B), resetting here would render the child again, fail again and report the same error twice.
    if (this.state.error && prevState.error && (a.length !== b.length || a.some((v, i) => !Object.is(v, b[i])))) this.reset();
  }

  reset = () => this.setState({ error: null });

  render() {
    return this.state.error ? this.props.fallback(this.state.error, this.reset) : this.props.children;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// 2. What a monitoring service would receive: errors the boundary caught, and errors nothing caught.
// ---------------------------------------------------------------------------------------------------------------
interface LogEntry {
  id: number;
  kind: "caught" | "not caught";
  message: string;
  where: string;
}
let nextLogId = 1;
const firstFrame = (info: ErrorInfo) => (info.componentStack ?? "").trim().split("\n")[0]?.trim() ?? "";

// ---------------------------------------------------------------------------------------------------------------
// 3. A live dashboard: three widgets share one feed that ticks every second. A "bad message" makes the price
//    widget throw while rendering. With one boundary per widget the others keep updating.
// ---------------------------------------------------------------------------------------------------------------
interface Message {
  tick: number;
  quote?: { symbol: string; price: number };
}

function Widget({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function PriceWidget({ message }: { message: Message }) {
  // A message without a quote throws a TypeError here, while rendering.
  return (
    <Widget title="Price (live)">
      <p className="text-2xl font-semibold tabular-nums">
        {message.quote!.symbol} {message.quote!.price.toFixed(2)}
      </p>
    </Widget>
  );
}

const HEADLINES = ["Markets open higher", "New release announced", "Servers scaled up", "Quarterly report due"];
function NewsWidget({ message }: { message: Message }) {
  return (
    <Widget title="News (live)">
      <p>{HEADLINES[message.tick % HEADLINES.length]}</p>
    </Widget>
  );
}

function StatsWidget({ message }: { message: Message }) {
  return (
    <Widget title="Uptime (live)">
      <p className="text-2xl font-semibold tabular-nums">{message.tick} s</p>
    </Widget>
  );
}

function WidgetFallback({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
      <p className="font-medium text-red-800">This widget failed</p>
      <p className="mt-1 text-red-700">{error.message}</p>
      <button className="mt-2 rounded-md border border-red-300 bg-white px-2.5 py-1 hover:bg-red-100" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}

function LiveDashboard({ onError }: { onError: (error: Error, info: ErrorInfo) => void }) {
  const [tick, setTick] = useState(0);
  const [badMessage, setBadMessage] = useState(false);
  const [whole, setWhole] = useState(false); // one boundary for the whole dashboard instead of one per widget

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const message: Message = badMessage ? { tick } : { tick, quote: { symbol: "ACME", price: 100 + tick * 0.37 } };
  const fix = (reset: () => void) => () => {
    setBadMessage(false); // the retry only helps if the cause is gone
    reset();
  };
  const fallback = (error: Error, reset: () => void) => <WidgetFallback error={error} onRetry={fix(reset)} />;

  const widgets = whole ? (
    <ErrorBoundary fallback={fallback} onError={onError}>
      <div className="grid gap-3 sm:grid-cols-3">
        <PriceWidget message={message} />
        <NewsWidget message={message} />
        <StatsWidget message={message} />
      </div>
    </ErrorBoundary>
  ) : (
    <div className="grid gap-3 sm:grid-cols-3">
      {[PriceWidget, NewsWidget, StatsWidget].map((W) => (
        <ErrorBoundary key={W.name} fallback={fallback} onError={onError}>
          <W message={message} />
        </ErrorBoundary>
      ))}
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-500" onClick={() => setBadMessage(true)}>
          Send a bad message
        </button>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={whole} onChange={(e) => setWhole(e.target.checked)} />
          One boundary for the whole dashboard
        </label>
        <span className="text-slate-500">ticks: {tick}</span>
      </div>
      {widgets}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 4. What a boundary does NOT catch, and how to get those errors into one.
// ---------------------------------------------------------------------------------------------------------------
function riskyCall(): never {
  throw new Error("risky call failed");
}

function NotCaught() {
  const [, setState] = useState();
  const [handled, setHandled] = useState<string | null>(null);
  const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            throw new Error("thrown in a click handler");
          }}
        >
          Throw in an event handler
        </button>
        <button
          className={btn}
          onClick={() =>
            setTimeout(() => {
              throw new Error("thrown in a timer");
            }, 0)
          }
        >
          Throw in a timer
        </button>
        <button className={btn} onClick={() => void Promise.reject(new Error("rejected promise nobody handled"))}>
          Reject a promise
        </button>
        <button
          className={btn}
          onClick={() => {
            try {
              riskyCall();
            } catch (e) {
              setHandled((e as Error).message);
            }
          }}
        >
          Handle with try/catch
        </button>
        <button
          className={`${btn} border-indigo-300 bg-indigo-50`}
          onClick={() =>
            setTimeout(() => {
              // The updater runs during render, so the throw happens inside React and the boundary sees it.
              setState(() => {
                throw new Error("async error thrown into the boundary");
              });
            }, 200)
          }
        >
          Send an async error to the boundary
        </button>
      </div>
      {handled && <p className="text-sm text-green-700">Handled with try/catch: {handled}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 5. Resetting by itself with resetKeys.
// ---------------------------------------------------------------------------------------------------------------
function Profile({ userId }: { userId: string }) {
  if (userId === "B") throw new Error("Cannot load the profile of user B");
  return <p>Profile of user {userId} loaded.</p>;
}

function ResetKeysDemo({ onError }: { onError: (error: Error, info: ErrorInfo) => void }) {
  const [userId, setUserId] = useState("A");
  return (
    <div className="space-y-2">
      <label className="text-sm">
        User:{" "}
        <select className="rounded-md border px-2 py-1" value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option>A</option>
          <option>B</option>
          <option>C</option>
        </select>
      </label>
      <ErrorBoundary
        resetKeys={[userId]}
        onError={onError}
        fallback={(error, reset) => (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
            {error.message}{" "}
            <button className="ml-2 underline" onClick={reset}>
              Try again (does not help: user B always fails)
            </button>
          </div>
        )}
      >
        <Profile userId={userId} />
      </ErrorBoundary>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
export function ErrorBoundaries() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const add = (entry: Omit<LogEntry, "id">) => setLog((l) => [{ id: nextLogId++, ...entry }, ...l].slice(0, 20));
  const caught = (error: Error, info: ErrorInfo) => add({ kind: "caught", message: error.message, where: firstFrame(info) });

  // Errors nothing caught reach the window: this is where a global reporter would listen.
  useEffect(() => {
    const onWindowError = (e: ErrorEvent) => add({ kind: "not caught", message: e.message, where: "window error event" });
    const onRejection = (e: PromiseRejectionEvent) =>
      add({ kind: "not caught", message: String((e.reason as Error)?.message ?? e.reason), where: "unhandledrejection" });
    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">1. A live dashboard: one boundary per widget</h2>
        <p className="text-sm text-slate-600">
          The feed ticks every second. Click &quot;Send a bad message&quot;: the price widget throws while rendering and shows its fallback, and the
          other two keep updating. Tick the checkbox and try again: with one boundary around everything, the whole dashboard is replaced. Retry
          fixes the cause and resets the boundary.
        </p>
        <LiveDashboard onError={caught} />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. What a boundary does not catch</h2>
        <p className="text-sm text-slate-600">
          Errors in event handlers, timers and promises never reach a boundary (see the log: &quot;not caught&quot;). Handle them with try/catch, or
          make React throw them during render (the last button), and the nearest boundary catches them.
        </p>
        <ErrorBoundary
          onError={caught}
          fallback={(error, reset) => (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
              Boundary caught: {error.message}{" "}
              <button className="ml-2 underline" onClick={reset}>
                Reset
              </button>
            </div>
          )}
        >
          <NotCaught />
        </ErrorBoundary>
      </section>

      <section className={section}>
        <h2 className="font-semibold">3. Resetting with resetKeys</h2>
        <p className="text-sm text-slate-600">Pick user B: the profile throws. Pick A or C and the boundary clears itself, because the key changed.</p>
        <ResetKeysDemo onError={caught} />
      </section>

      <section className={section}>
        <h2 className="font-semibold">4. Why a class, and not a hook?</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
          <li>
            React looks up the tree for a component that declares <code>getDerivedStateFromError</code> or <code>componentDidCatch</code>. A hook
            leaves no such marker.
          </li>
          <li>The fallback must be chosen during rendering, right after the child threw. A state setter only schedules a later update.</li>
          <li>There is no hook for it in React today, so you write the boundary once (or use the react-error-boundary library) and keep everything else as functions.</li>
        </ul>
      </section>

      <section className={section}>
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Error log (what a monitoring service would receive)</h2>
          <button className="text-sm underline" onClick={() => setLog([])}>
            Clear
          </button>
        </div>
        {log.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing yet.</p>
        ) : (
          <ul className="space-y-1 text-sm" data-testid="error-log">
            {log.map((entry) => (
              <li key={entry.id} className="flex gap-2">
                <span className={entry.kind === "caught" ? "rounded bg-green-100 px-1.5 text-green-800" : "rounded bg-amber-100 px-1.5 text-amber-800"}>
                  {entry.kind}
                </span>
                <span>{entry.message}</span>
                <span className="text-slate-400">{entry.where}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
