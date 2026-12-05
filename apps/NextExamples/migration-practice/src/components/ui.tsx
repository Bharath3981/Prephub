import type { ReactNode } from "react";

// Small shared pieces, with no state, so they work in both routers.
export function PageHeader({ title, badge, children }: { title: string; badge?: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {badge && <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">{badge}</span>}
      </div>
      {children && <p className="mt-2 text-slate-600">{children}</p>}
    </div>
  );
}

export function Spinner({ label = "Loading..." }: { label?: string }) {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-slate-500">
      <span className="size-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
      {label}
    </p>
  );
}

export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card animate-pulse space-y-3">
          <div className="h-20 rounded-lg bg-slate-200" />
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-4 w-1/3 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
