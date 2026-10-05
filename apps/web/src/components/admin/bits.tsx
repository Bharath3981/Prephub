import type { ReactNode } from "react";
import { Badge, type Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/lib/admin/hooks";
import type { SortState } from "@/lib/admin/sort";
import { ChevronDownIcon, ChevronUpIcon } from "@/components/ui/icons";

export const StatusBadge = ({ status }: { status: string }) => {
  const tones: Record<string, Tone> = { PUBLISHED: "success", ACTIVE: "success", DRAFT: "neutral", DISABLED: "danger", PUBLIC: "success", AUTHENTICATED: "accent", ROLES: "warning" };
  return <Badge tone={tones[status] ?? "neutral"}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
};

export function LoadingBlock() {
  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}

export function ErrorBlock({ error, retry }: { error: unknown; retry?: () => void }) {
  return (
    <div className="rounded-xl border border-danger/30 bg-danger-soft px-6 py-8 text-center text-sm text-danger">
      <p>{errorMessage(error)}</p>
      {retry && (
        <Button variant="secondary" size="sm" onClick={retry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyBlock({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted">{children}</div>}
    </div>
  );
}

/** Table pieces with one consistent look. */
export const Table = ({ children }: { children: ReactNode }) => (
  <div className="overflow-x-auto rounded-xl border border-border bg-surface [&_tbody_tr:last-child>td]:border-b-0">
    <table className="w-full text-left text-sm">{children}</table>
  </div>
);
export const Th = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <th className={cn("border-b border-border bg-surface-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted", className)}>{children}</th>
);
/** A column header you can click to sort by. */
export function SortTh({ label, sortKey, sort, onSort, className }: { label: string; sortKey: string; sort: SortState | null; onSort: (key: string) => void; className?: string }) {
  const active = sort?.key === sortKey ? sort.dir : null;
  return (
    <th
      aria-sort={active === "asc" ? "ascending" : active === "desc" ? "descending" : "none"}
      className={cn("border-b border-border bg-surface-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted", className)}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        title={`Sort by ${label.toLowerCase()}`}
        className={cn("inline-flex items-center gap-1.5 rounded uppercase tracking-wide hover:text-foreground", active && "text-foreground")}
      >
        {label}
        <span className="flex flex-col leading-none" aria-hidden="true">
          <span className={active === "asc" ? "text-accent" : "opacity-30"}><ChevronUpIcon /></span>
          <span className={cn("-mt-0.5", active === "desc" ? "text-accent" : "opacity-30")}><ChevronDownIcon /></span>
        </span>
      </button>
    </th>
  );
}
export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <td className={cn("border-b border-border px-4 py-3 align-middle", className)}>{children}</td>
);
