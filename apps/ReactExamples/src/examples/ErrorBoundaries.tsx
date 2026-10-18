import { Component, useState, type ReactNode } from "react";

// An error boundary catches errors thrown while a child component is RENDERING and shows a fallback instead.
// It must be a class: React looks for these two methods, and there is no hook that does the same.
class ErrorBoundary extends Component<
  { children: ReactNode; fallback: (error: Error, tryAgain: () => void) => ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  // 1. A child threw while rendering: remember the error, so the next render shows the fallback.
  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  // 2. Runs after that, a good place to report the error (to a logging service, for example).
  componentDidCatch(error: Error) {
    console.log("The boundary caught:", error.message);
  }

  render() {
    if (this.state.error) return this.props.fallback(this.state.error, () => this.setState({ error: null }));
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------------------------
// Part 1: a component that crashes while rendering
// ---------------------------------------------------------------------------------------------
function Profile({ crash }: { crash: boolean }) {
  if (crash) throw new Error("The profile crashed while rendering");
  return <p className="rounded-md bg-green-50 p-3 text-green-800">Profile loaded.</p>;
}

function CrashDemo() {
  const [crash, setCrash] = useState(false);
  const [clicks, setClicks] = useState(0);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 rounded-lg border border-slate-200 p-3">
        <p className="text-sm font-medium">Inside the error boundary</p>
        <ErrorBoundary
          fallback={(error, tryAgain) => (
            <div role="alert" className="space-y-2 rounded-md bg-red-50 p-3 text-red-800">
              <p className="font-medium">Something went wrong here.</p>
              <p className="text-sm">{error.message}</p>
              <button
                className="rounded-md border border-red-300 bg-white px-3 py-1 text-sm hover:bg-red-100"
                onClick={() => {
                  setCrash(false); // fix the cause first, otherwise it would crash again
                  tryAgain();
                }}
              >
                Try again
              </button>
            </div>
          )}
        >
          <Profile crash={crash} />
          <button className="mt-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500" onClick={() => setCrash(true)}>
            Break the profile
          </button>
        </ErrorBoundary>
      </div>

      <div className="space-y-2 rounded-lg border border-slate-200 p-3">
        <p className="text-sm font-medium">Outside the boundary</p>
        <p className="text-sm text-slate-600">This part is not affected by the crash.</p>
        <button className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100" onClick={() => setClicks((c) => c + 1)}>
          Clicked {clicks} times
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Part 2: errors that a boundary does NOT catch
// ---------------------------------------------------------------------------------------------
function NotCaughtDemo() {
  const [message, setMessage] = useState("");

  return (
    <ErrorBoundary fallback={(error) => <p role="alert">Boundary: {error.message}</p>}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100"
          onClick={() => {
            setMessage("Nothing changed on screen. The boundary does not see errors in event handlers. Open the browser console to see it.");
            throw new Error("thrown in a click handler");
          }}
        >
          Throw in a click handler
        </button>
        <button
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100"
          onClick={() => {
            try {
              throw new Error("thrown in a click handler");
            } catch (error) {
              setMessage(`Handled with try/catch: ${(error as Error).message}`);
            }
          }}
        >
          Handle it with try/catch
        </button>
      </div>
      {message && <p className="mt-2 text-sm text-slate-700">{message}</p>}
    </ErrorBoundary>
  );
}

// ---------------------------------------------------------------------------------------------
export function ErrorBoundaries() {
  const section = "space-y-3 rounded-lg border border-slate-200 p-4";
  return (
    <div className="space-y-5">
      <section className={section}>
        <h2 className="font-semibold">1. A crash inside a boundary</h2>
        <p className="text-sm text-slate-600">
          Click &quot;Break the profile&quot;. The profile throws while rendering, the boundary shows its fallback, and the counter outside it keeps
          working. Without a boundary, the whole page would go blank. &quot;Try again&quot; fixes the cause and shows the profile again.
        </p>
        <CrashDemo />
      </section>

      <section className={section}>
        <h2 className="font-semibold">2. What a boundary does not catch</h2>
        <p className="text-sm text-slate-600">
          A boundary only catches errors thrown while rendering. An error in an event handler (also in a timer or a promise) is not caught: use
          try/catch there.
        </p>
        <NotCaughtDemo />
      </section>
    </div>
  );
}
