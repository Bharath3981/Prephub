import { useEffect, useState } from "react";

type Status = "idle" | "running" | "paused";

// The interval lives in an effect that depends on `status`: it starts when the timer runs, and its cleanup
// clears it on Pause, Stop and unmount. Pause keeps the count, Stop resets it.
export function TimerControls() {
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000); // functional update: never a stale count
    return () => clearInterval(id);
  }, [status]);

  const stop = () => {
    setStatus("idle");
    setSeconds(0);
  };

  const btn = "rounded-md px-3 py-1.5 disabled:opacity-50";
  return (
    <div className="space-y-3">
      <p className="text-4xl font-semibold tabular-nums" aria-live="off">
        {seconds}
      </p>
      <p className="text-sm text-slate-600">
        Status: <b>{status}</b>
      </p>
      <div className="flex flex-wrap gap-2">
        {status === "idle" && (
          <button className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`} onClick={() => setStatus("running")}>
            Start
          </button>
        )}
        {status === "running" && (
          <button className={`${btn} border hover:bg-slate-100`} onClick={() => setStatus("paused")}>
            Pause
          </button>
        )}
        {status === "paused" && (
          <button className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`} onClick={() => setStatus("running")}>
            Resume
          </button>
        )}
        <button className={`${btn} border hover:bg-slate-100`} onClick={stop} disabled={status === "idle" && seconds === 0}>
          Stop
        </button>
      </div>
    </div>
  );
}
