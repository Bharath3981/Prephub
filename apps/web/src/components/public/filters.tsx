import Link from "next/link";
import { cn } from "@/lib/utils";
import { buildHref, type SearchParams, first } from "@/lib/url";

/**
 * A row of filter links (All / Easy / Medium / Hard ...). Each filter is just a URL, so the page
 * stays a Server Component and every filtered view is shareable. Changing a filter drops ?page.
 */
export function FilterLinks({
  label,
  param,
  options,
  basePath,
  searchParams,
}: {
  label: string;
  param: string;
  options: { value: string; label: string }[];
  basePath: string;
  searchParams: SearchParams;
}) {
  const current = first(searchParams[param]) ?? "";
  const others = Object.fromEntries(Object.keys(searchParams).filter((k) => k !== param && k !== "page").map((k) => [k, first(searchParams[k])]));

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">{label}:</span>
      {[{ value: "", label: "All" }, ...options].map((o) => (
        <Link
          key={o.value || "all"}
          href={buildHref(basePath, { ...others, [param]: o.value })}
          aria-current={current === o.value ? "true" : undefined}
          className={cn(
            "rounded-full border px-3 py-1 transition-colors",
            current === o.value ? "border-accent bg-accent-soft text-accent-strong" : "border-border text-muted hover:border-accent hover:text-foreground",
          )}
        >
          {o.label}
        </Link>
      ))}
    </div>
  );
}
