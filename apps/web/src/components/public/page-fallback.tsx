/** Placeholder shown while a page's request-time data (params, searchParams) is being read. */
export function PageFallback() {
  return (
    <div className="animate-pulse space-y-4" role="status" aria-label="Loading">
      <div className="h-8 w-1/3 rounded bg-border" />
      <div className="h-4 w-2/3 rounded bg-border" />
      <div className="h-4 w-1/2 rounded bg-border" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-xl bg-border" />
        <div className="h-32 rounded-xl bg-border" />
        <div className="h-32 rounded-xl bg-border" />
      </div>
    </div>
  );
}
