import { Link } from "react-router-dom";
import { LEVELS, REACT_EXAMPLES, type Level } from "./examples";

export const LEVEL_STYLES: Record<Level, string> = {
  Easy: "bg-emerald-100 text-emerald-800",
  Medium: "bg-amber-100 text-amber-800",
  Hard: "bg-rose-100 text-rose-800",
};

export function Dashboard() {
  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-bold">React Examples</h1>
        <p className="text-sm text-slate-600">Pick an example to open it on its own page.</p>
      </header>
      {LEVELS.map((level) => {
        const items = REACT_EXAMPLES.filter((e) => e.level === level);
        return (
          <section key={level} className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${LEVEL_STYLES[level]}`}>{level}</span>
              <span className="text-sm font-normal text-slate-500">{items.length} examples</span>
            </h2>
            {items.length === 0 ? (
              <p className="text-sm text-slate-500">Nothing here yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((e) => (
                  <Link
                    key={e.id}
                    to={`/examples/${e.id}`}
                    className="rounded-lg border border-slate-200 p-4 shadow-sm transition hover:border-indigo-400 hover:shadow"
                  >
                    <h3 className="font-semibold">{e.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{e.summary}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
