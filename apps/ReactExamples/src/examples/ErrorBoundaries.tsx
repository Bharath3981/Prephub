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

// A component with a "bug": after you click, it throws while rendering.
function Bomb() {
  const [explode, setExplode] = useState(false);
  if (explode) throw new Error("Boom!");
  return (
    <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-white" onClick={() => setExplode(true)}>
      Break me
    </button>
  );
}

export function ErrorBoundaries() {
  const [count, setCount] = useState(0);
  return (
    <div className="space-y-4">
      <ErrorBoundary fallback={(error, tryAgain) => (
        <div className="space-y-2 rounded-lg border border-red-400 bg-red-50 p-4 text-sm text-red-700">
          <p>Something went wrong: {error.message}</p>
          <button className="rounded-md bg-red-600 px-3 py-1.5 text-white" onClick={tryAgain}>
            Try again
          </button>
        </div>
      )}>
        <p className="text-sm text-slate-600">Inside the boundary: click "Break me" to throw an error while rendering.</p>
        <Bomb />
      </ErrorBoundary>

      {/* Outside the boundary: it keeps working after the crash. */}
      <button className="rounded-md border px-3 py-1.5" onClick={() => setCount(count + 1)}>
        Outside the boundary: clicked {count} times
      </button>
    </div>
  );
}