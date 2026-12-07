import { Spinner } from "@/components/ui";

// was: RouteProgress with router.events. Now: shown while this page's data loads (it replaces the old bar and badge).
export default function Loading() {
  return (
    <div className="space-y-4">
      <Spinner label="Loading orders..." />
      <div className="card h-40 animate-pulse bg-slate-100" />
    </div>
  );
}
