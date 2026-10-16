import { Link, useParams } from "react-router-dom";
import { LEVEL_STYLES } from "./Dashboard";
import { findExample } from "./examples";

export function ExamplePage() {
  const { id } = useParams();
  const example = findExample(id);

  if (!example) {
    return (
      <main className="mx-auto max-w-3xl space-y-3 p-6">
        <p>Example not found.</p>
        <Link to="/" className="text-indigo-600 underline">Back to all examples</Link>
      </main>
    );
  }

  const { title, summary, level, Component } = example;
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <Link to="/" className="text-sm text-indigo-600 hover:underline">← All examples</Link>
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold">{title}</h1>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${LEVEL_STYLES[level]}`}>{level}</span>
      </div>
      <p className="text-sm text-slate-600">{summary}</p>
      <div className="rounded-lg border border-slate-200 p-4 shadow-sm">
        <Component />
      </div>
    </main>
  );
}
