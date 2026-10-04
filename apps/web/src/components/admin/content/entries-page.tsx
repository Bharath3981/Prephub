"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { DifficultyBadge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";

import { ConfirmDialog } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, StatusBadge, Table, Td, Th } from "@/components/admin/bits";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { apiFetch } from "@/lib/api/client";
import type { PaginationMeta } from "@/lib/api/types";
import { useAdminMutation } from "@/lib/admin/hooks";
import { moveId } from "@/lib/admin/schemas";
import type { CategoryM, EntrySummaryM, SectionM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { formatDate } from "@/lib/utils";
import { Select } from "@/components/ui/select";

const M = "/api/v1/management";
const LIMIT = 20;

export function EntriesPage({ sectionId }: { sectionId: string }) {
  return (
    <RequirePermission permission="admin.access">
      <Content sectionId={sectionId} />
    </RequirePermission>
  );
}

function Content({ sectionId }: { sectionId: string }) {
  const { can } = useAuth();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState<EntrySummaryM | null>(null);
  const listKey = ["entries", sectionId];

  const section = useQuery({ queryKey: ["section", sectionId], queryFn: async () => (await apiFetch<{ section: SectionM }>(`${M}/sections/${sectionId}`)).data.section });
  const category = useQuery({
    queryKey: ["category", section.data?.categoryId],
    enabled: !!section.data,
    queryFn: async () => (await apiFetch<{ category: CategoryM }>(`${M}/categories/${section.data!.categoryId}`)).data.category,
  });
  const entries = useQuery({
    queryKey: [...listKey, page, status],
    queryFn: () => apiFetch<{ entries: EntrySummaryM[] }>(`${M}/sections/${sectionId}/entries?page=${page}&limit=${LIMIT}${status ? `&status=${status}` : ""}`),
    placeholderData: (previous) => previous, // no flicker between pages
  });

  const publish = useAdminMutation({
    mutationFn: (v: { id: string; action: "publish" | "unpublish" }) => apiFetch(`${M}/entries/${v.id}/${v.action}`, { method: "POST" }),
    invalidate: [listKey, ["sections"]],
    revalidatePublic: true,
    successMessage: "Status updated",
  });
  const reorder = useAdminMutation({
    mutationFn: (ids: string[]) => apiFetch(`${M}/sections/${sectionId}/entries/reorder`, { method: "POST", json: { ids } }),
    invalidate: [listKey],
    revalidatePublic: true,
  });
  const remove = useAdminMutation({
    mutationFn: (e: EntrySummaryM) => apiFetch(`${M}/entries/${e.id}`, { method: "DELETE" }),
    invalidate: [listKey, ["sections"], ["categories"]],
    revalidatePublic: true,
    successMessage: "Entry deleted",
    onSuccess: () => setDeleting(null),
  });

  if (section.error) return <ErrorBlock error={section.error} retry={section.refetch} />;
  const rows = entries.data?.data.entries ?? [];
  const meta = entries.data?.meta as PaginationMeta | undefined;
  const canReorder = can("entry.edit") && !status && (meta?.totalPages ?? 1) <= 1; // positions only make sense on a full list
  const ids = rows.map((e) => e.id);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Content", href: "/admin/content" },
          { label: category.data?.name ?? "…", href: category.data ? `/admin/content/${category.data.id}` : undefined },
          { label: section.data?.name ?? "…" },
        ]}
      />
      <PageHeader
        title={section.data?.name ?? "Section"}
        description="Entries in this section. Drafts are only visible here until you publish them."
        actions={can("entry.create") && <Link href={`/admin/content/entries/new?sectionId=${sectionId}`} className={buttonClass("primary")}>New entry</Link>}
      />

      <div className="mb-4 flex items-center gap-2 text-sm">
        <label htmlFor="status-filter" className="text-muted">Show</label>
        <Select id="status-filter" value={status} onChange={(v) => { setStatus(v); setPage(1); }} className="h-9 w-40">
          <option value="">All entries</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Drafts</option>
        </Select>
      </div>

      {entries.isLoading && <LoadingBlock />}
      {entries.error && <ErrorBlock error={entries.error} retry={entries.refetch} />}
      {entries.data && rows.length === 0 && <EmptyBlock title="No entries here yet">Create one with “New entry”.</EmptyBlock>}
      {rows.length > 0 && (
        <Table>
          <thead>
            <tr><Th>Title</Th><Th>Status</Th><Th>Difficulty</Th><Th>Tags</Th><Th>Updated</Th><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {rows.map((e, i) => (
              <tr key={e.id}>
                <Td className="max-w-xs">
                  <Link href={`/admin/content/entries/${e.id}`} className="font-medium text-accent hover:underline">{e.title}</Link>
                  <div className="text-xs text-muted">/{e.slug}</div>
                </Td>
                <Td><StatusBadge status={e.status} /></Td>
                <Td>{e.difficulty ? <DifficultyBadge difficulty={e.difficulty} /> : <span className="text-muted">–</span>}</Td>
                <Td className="text-muted">{e.tags.map((t) => t.name).join(", ") || "–"}</Td>
                <Td className="whitespace-nowrap text-muted">{formatDate(e.updatedAt)}</Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1">
                    {canReorder && (
                      <>
                        <Button variant="ghost" size="sm" aria-label={`Move ${e.title} up`} disabled={i === 0 || reorder.isPending} onClick={() => reorder.mutate(moveId(ids, i, -1))}>↑</Button>
                        <Button variant="ghost" size="sm" aria-label={`Move ${e.title} down`} disabled={i === rows.length - 1 || reorder.isPending} onClick={() => reorder.mutate(moveId(ids, i, 1))}>↓</Button>
                      </>
                    )}
                    {can("entry.publish") && (
                      <Button variant="secondary" size="sm" disabled={publish.isPending} onClick={() => publish.mutate({ id: e.id, action: e.status === "PUBLISHED" ? "unpublish" : "publish" })}>
                        {e.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      </Button>
                    )}
                    {can("entry.delete") && <Button variant="ghost" size="sm" className="text-danger" onClick={() => setDeleting(e)}>Delete</Button>}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</Button>
          <span className="text-muted">Page {meta.page} of {meta.totalPages} · {meta.total} entries</span>
          <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</Button>
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting?.title}”?`}
        message="This removes the entry for good, including its links to other entries."
        confirmLabel="Delete entry"
        danger
        busy={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
