"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, Table, Td, Th } from "@/components/admin/bits";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiFetch } from "@/lib/api/client";
import type { CursorMeta } from "@/lib/api/types";
import type { AuditDetail, AuditItem } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/utils";
import { Select } from "@/components/ui/select";
import { IconButton } from "@/components/ui/icon-button";
import { useTableSort } from "@/lib/admin/sort";
import { ChevronUpIcon, EyeIcon } from "@/components/ui/icons";

const BASE = "/api/v1/management/audit-logs";

export function AuditPage() {
  return (
    <RequirePermission permission="audit.view">
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const [action, setAction] = useState("");
  const [outcome, setOutcome] = useState("");
  const [actor, setActor] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const debouncedActor = useDebouncedValue(actor.trim(), 350);

  const actions = useQuery({ queryKey: ["audit-actions"], queryFn: async () => (await apiFetch<{ actions: { action: string; count: number }[] }>(`${BASE}/actions`)).data.actions });

  /**
   * Cursor pagination: each page tells us where the next one starts (meta.nextCursor). useInfiniteQuery
   * keeps every loaded page and appends the next one when we ask, which is what a "Load more" list needs.
   */
  const logs = useInfiniteQuery({
    queryKey: ["audit", action, outcome, debouncedActor, from, to],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const qs = new URLSearchParams({ limit: "25" });
      if (pageParam) qs.set("cursor", pageParam);
      if (action) qs.set("action", action);
      if (outcome) qs.set("outcome", outcome);
      if (debouncedActor) qs.set("actor", debouncedActor);
      if (from) qs.set("from", new Date(`${from}T00:00:00`).toISOString());
      if (to) qs.set("to", new Date(`${to}T23:59:59.999`).toISOString());
      const res = await apiFetch<{ logs: AuditItem[] }, CursorMeta>(`${BASE}?${qs}`);
      return { logs: res.data.logs, nextCursor: res.meta?.nextCursor ?? null };
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const loaded = logs.data?.pages.flatMap((p) => p.logs) ?? [];
  const table = useTableSort(loaded, { when: (r) => r.createdAt, who: (r) => r.actor?.email, action: (r) => r.action, result: (r) => r.outcome, target: (r) => r.entityType });
  const rows = table.rows;

  return (
    <div>
      <PageHeader title="Audit log" description="Every change and security event, newest first. The log is append-only: it cannot be edited or deleted." />
      <div className="mb-4 flex flex-wrap items-end gap-3 text-sm">
        <label className="space-y-1"><span className="block text-xs text-muted">Action</span>
          <Select value={action} onChange={(v) => setAction(v)} className="h-9 w-56">
            <option value="">All actions</option>
            {actions.data?.map((a) => <option key={a.action} value={a.action}>{a.action} ({a.count})</option>)}
          </Select></label>
        <label className="space-y-1"><span className="block text-xs text-muted">Result</span>
          <Select value={outcome} onChange={(v) => setOutcome(v)} className="h-9 w-36"><option value="">Any</option><option value="SUCCESS">Success</option><option value="FAILURE">Failure</option></Select></label>
        <label className="space-y-1"><span className="block text-xs text-muted">Who (email)</span><Input value={actor} onChange={(e) => setActor(e.target.value)} placeholder="part of an email" className="h-9 w-48" /></label>
        <label className="space-y-1"><span className="block text-xs text-muted">From</span><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 w-40" /></label>
        <label className="space-y-1"><span className="block text-xs text-muted">To</span><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 w-40" /></label>
      </div>

      {logs.isLoading && <LoadingBlock />}
      {logs.error && <ErrorBlock error={logs.error} retry={logs.refetch} />}
      {logs.data && rows.length === 0 && <EmptyBlock title="No events match these filters" />}
      {rows.length > 0 && (
        <Table>
          <thead><tr><SortTh label="When" sortKey="when" sort={table.sort} onSort={table.toggle} /><SortTh label="Who" sortKey="who" sort={table.sort} onSort={table.toggle} /><SortTh label="Action" sortKey="action" sort={table.sort} onSort={table.toggle} /><SortTh label="Result" sortKey="result" sort={table.sort} onSort={table.toggle} /><SortTh label="Target" sortKey="target" sort={table.sort} onSort={table.toggle} /><Th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <Row key={r.id} item={r} expanded={open === r.id} onToggle={() => setOpen(open === r.id ? null : r.id)} />
            ))}
          </tbody>
        </Table>
      )}
      <div className="mt-4 flex items-center justify-between text-sm text-muted">
        <span>{rows.length} event{rows.length === 1 ? "" : "s"} loaded</span>
        {logs.hasNextPage ? (
          <Button variant="secondary" size="sm" disabled={logs.isFetchingNextPage} onClick={() => logs.fetchNextPage()}>{logs.isFetchingNextPage ? "Loading…" : "Load more"}</Button>
        ) : rows.length > 0 ? <span>End of the log</span> : null}
      </div>
    </div>
  );
}

function Row({ item, expanded, onToggle }: { item: AuditItem; expanded: boolean; onToggle: () => void }) {
  // Details (the before/after values) are only fetched when a row is opened.
  const detail = useQuery({ queryKey: ["audit-detail", item.id], enabled: expanded, queryFn: async () => (await apiFetch<{ log: AuditDetail }>(`${BASE}/${item.id}`)).data.log });
  return (
    <>
      <tr>
        <Td className="whitespace-nowrap text-muted">{formatDateTime(item.createdAt)}</Td>
        <Td>{item.actor?.email ?? <span className="text-muted">anonymous</span>}{item.actor?.role && <div className="text-xs text-muted">{item.actor.role}</div>}</Td>
        <Td><code className="text-xs">{item.action}</code></Td>
        <Td><Badge tone={item.outcome === "SUCCESS" ? "success" : "danger"}>{item.outcome === "SUCCESS" ? "Success" : "Failure"}</Badge></Td>
        <Td className="text-muted">{item.entityType ?? "–"}</Td>
        <Td className="text-right"><IconButton label={expanded ? "Hide details" : "Show details"} icon={expanded ? <ChevronUpIcon /> : <EyeIcon />} aria-expanded={expanded} onClick={onToggle} /></Td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={6} className="border-b border-border bg-surface-2 px-4 py-3 text-xs">
            {detail.isLoading && "Loading…"}
            {detail.error && !detail.data && <ErrorBlock error={detail.error} retry={detail.refetch} />}
            {detail.data && (
              <div className="grid gap-3 md:grid-cols-2">
                <div><p className="mb-1 font-semibold">Before</p><pre className="overflow-x-auto rounded bg-surface p-2">{detail.data.before ? JSON.stringify(detail.data.before, null, 2) : "–"}</pre></div>
                <div><p className="mb-1 font-semibold">After</p><pre className="overflow-x-auto rounded bg-surface p-2">{detail.data.after ? JSON.stringify(detail.data.after, null, 2) : "–"}</pre></div>
                <p className="text-muted md:col-span-2">From {detail.data.ip ?? "unknown address"} · request <code>{detail.data.requestId ?? "–"}</code> · entity id <code>{detail.data.entityId ?? "–"}</code></p>
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
