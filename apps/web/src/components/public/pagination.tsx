import Link from "next/link";
import type { PaginationMeta } from "@/lib/api/types";
import { buildHref, type SearchParams, first } from "@/lib/url";
import { buttonClass } from "@/components/ui/button";

/** Previous/Next as plain links, so every page has its own URL (shareable, crawlable, back button works). */
export function Pagination({ basePath, searchParams, meta }: { basePath: string; searchParams: SearchParams; meta?: PaginationMeta }) {
  if (!meta || meta.totalPages <= 1) return null;
  const params = Object.fromEntries(Object.keys(searchParams).map((k) => [k, first(searchParams[k])]));
  const to = (page: number) => buildHref(basePath, { ...params, page: page === 1 ? undefined : page });

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
      {meta.page > 1 ? (
        <Link href={to(meta.page - 1)} className={buttonClass("secondary", "sm")}>
          ← Previous
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-muted">
        Page {meta.page} of {meta.totalPages} · {meta.total} results
      </span>
      {meta.page < meta.totalPages ? (
        <Link href={to(meta.page + 1)} className={buttonClass("secondary", "sm")}>
          Next →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
