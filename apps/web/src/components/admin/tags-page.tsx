"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, Table, Td, Th } from "@/components/admin/bits";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiFetch } from "@/lib/api/client";
import type { PaginationMeta } from "@/lib/api/types";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import type { TagM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { Select } from "@/components/ui/select";
import { IconButton } from "@/components/ui/icon-button";
import { useTableSort } from "@/lib/admin/sort";
import { MergeIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";

const BASE = "/api/v1/management/tags";
const nameSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(40, "At most 40 characters") });

export function TagsPage() {
  return (
    <RequirePermission permission="admin.access">
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const { can } = useAuth();
  const manage = can("tag.manage");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [unused, setUnused] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [renaming, setRenaming] = useState<TagM | null>(null);
  const [merging, setMerging] = useState<TagM | null>(null);
  const [deleting, setDeleting] = useState<TagM | null>(null);
  const [pruning, setPruning] = useState(false);
  const [creating, setCreating] = useState(false);

  const qs = new URLSearchParams({ page: String(page), limit: "20", sort: "name" });
  if (debouncedSearch) qs.set("search", debouncedSearch);
  if (unused) qs.set("unused", unused);
  const tags = useQuery({
    queryKey: ["tags-admin", page, debouncedSearch, unused],
    queryFn: () => apiFetch<{ tags: TagM[] }>(`${BASE}?${qs}`),
    placeholderData: (previous) => previous,
  });

  const afterChange = { invalidate: [["tags-admin"]], revalidatePublic: true };
  const remove = useAdminMutation({ mutationFn: (t: TagM) => apiFetch(`${BASE}/${t.id}?force=true`, { method: "DELETE" }), ...afterChange, successMessage: "Tag deleted", onSuccess: () => setDeleting(null) });
  const prune = useAdminMutation({
    mutationFn: () => apiFetch<{ deleted: number }>(`${BASE}/prune`, { method: "POST" }),
    ...afterChange,
    successMessage: (r) => `Removed ${r.data.deleted} unused tag${r.data.deleted === 1 ? "" : "s"}`,
    onSuccess: () => setPruning(false),
  });

  const rows = tags.data?.data.tags ?? [];
  const table = useTableSort(rows, { tag: (t) => t.name, entries: (t) => t.entryCount });
  const meta = tags.data?.meta as PaginationMeta | undefined;

  return (
    <div>
      <PageHeader
        title="Tags"
        description="Tags connect entries across topics. Keep them tidy: merge near-duplicates and remove unused ones."
        actions={manage && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setPruning(true)}>Remove unused tags</Button>
            <Button onClick={() => setCreating(true)}>New tag</Button>
          </div>
        )}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input aria-label="Search tags" placeholder="Search tags…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="h-9 w-56" />
        <Select aria-label="Usage" value={unused} onChange={(v) => { setUnused(v); setPage(1); }} className="h-9 w-44">
          <option value="">All tags</option><option value="true">Unused only</option><option value="false">In use</option>
        </Select>
      </div>

      {tags.isLoading && <LoadingBlock />}
      {tags.error && <ErrorBlock error={tags.error} retry={tags.refetch} />}
      {tags.data && rows.length === 0 && <EmptyBlock title="No tags match" />}
      {rows.length > 0 && (
        <Table>
          <thead><tr><SortTh label="Tag" sortKey="tag" sort={table.sort} onSort={table.toggle} /><SortTh label="Entries" sortKey="entries" sort={table.sort} onSort={table.toggle} />{manage && <Th className="text-right">Actions</Th>}</tr></thead>
          <tbody>
            {table.rows.map((t) => (
              <tr key={t.id}>
                <Td><span className="font-medium">#{t.name}</span> <span className="text-xs text-muted">/{t.slug}</span></Td>
                <Td>{t.entryCount === 0 ? <span className="text-muted">unused</span> : t.entryCount}</Td>
                {manage && (
                  <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      <IconButton label={`Rename #${t.name}`} icon={<PencilIcon />} onClick={() => setRenaming(t)} />
                      <IconButton label={`Merge #${t.name} into another tag`} icon={<MergeIcon />} onClick={() => setMerging(t)} />
                      <IconButton label={`Delete #${t.name}`} icon={<TrashIcon />} tone="danger" onClick={() => setDeleting(t)} />
                    </div>
                  </Td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</Button>
          <span className="text-muted">Page {meta.page} of {meta.totalPages} · {meta.total} tags</span>
          <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</Button>
        </div>
      )}

      <CreateModal open={creating} onClose={() => setCreating(false)} />
      <RenameModal tag={renaming} onClose={() => setRenaming(null)} />
      <MergeModal tag={merging} onClose={() => setMerging(null)} />
      <ConfirmDialog open={deleting !== null} title={`Delete #${deleting?.name}?`} message={deleting && deleting.entryCount > 0 ? <>It is removed from its <strong>{deleting.entryCount}</strong> entr{deleting.entryCount === 1 ? "y" : "ies"}. To keep those links, merge it into another tag instead.</> : "Nothing uses this tag."} confirmLabel="Delete tag" danger busy={remove.isPending} onConfirm={() => deleting && remove.mutate(deleting)} onClose={() => setDeleting(null)} />
      <ConfirmDialog open={pruning} title="Remove all unused tags?" message="Every tag that no entry uses is deleted. Tags that are in use are not touched." confirmLabel="Remove unused" busy={prune.isPending} onConfirm={() => prune.mutate()} onClose={() => setPruning(false)} />
    </div>
  );
}

function CreateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<{ name: string }>({ resolver: zodResolver(nameSchema), defaultValues: { name: "" } });
  useEffect(() => { if (open) { setFormError(null); reset({ name: "" }); } }, [open, reset]);
  const save = useAdminMutation({
    mutationFn: (v: { name: string }) => apiFetch(BASE, { method: "POST", json: v }),
    invalidate: [["tags-admin"]],
    revalidatePublic: true,
    successMessage: "Tag created",
    onSuccess: onClose,
    onError: (err) => setFormError(applyApiError(err, setError, ["name"]) ?? errorMessage(err)),
  });
  return (
    <Modal open={open} onClose={onClose} title="New tag">
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Name" htmlFor="new-tag-name" error={errors.name?.message} hint="For example “Closures” or “Rate limiting”. A tag only shows on the site once an entry uses it.">
          <Input id="new-tag-name" autoFocus {...register("name")} />
        </Field>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={save.isPending}>Create tag</Button></div>
      </form>
    </Modal>
  );
}

function RenameModal({ tag, onClose }: { tag: TagM | null; onClose: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<{ name: string }>({ resolver: zodResolver(nameSchema) });
  useEffect(() => { if (tag) { setFormError(null); reset({ name: tag.name }); } }, [tag, reset]);
  const save = useAdminMutation({
    mutationFn: (v: { name: string }) => apiFetch(`${BASE}/${tag!.id}`, { method: "PATCH", json: v }),
    invalidate: [["tags-admin"]],
    revalidatePublic: true,
    successMessage: "Tag renamed",
    onSuccess: onClose,
    onError: (err) => setFormError(applyApiError(err, setError, ["name"]) ?? errorMessage(err)),
  });
  return (
    <Modal open={tag !== null} onClose={onClose} title="Rename tag">
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}{formError.includes("exists") && " Use Merge to combine two tags."}</Alert>}
        <Field label="Name" htmlFor="tag-name" error={errors.name?.message} hint="The page address changes with the name.">
          <Input id="tag-name" autoFocus {...register("name")} />
        </Field>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button></div>
      </form>
    </Modal>
  );
}

function MergeModal({ tag, onClose }: { tag: TagM | null; onClose: () => void }) {
  const [target, setTarget] = useState("");
  const others = useQuery({
    queryKey: ["tags-admin", "all"],
    enabled: tag !== null,
    queryFn: async () => (await apiFetch<{ tags: TagM[] }>(`${BASE}?limit=100`)).data.tags,
  });
  useEffect(() => { if (tag) setTarget(""); }, [tag]);
  const merge = useAdminMutation({
    mutationFn: () => apiFetch<{ movedEntries: number }>(`${BASE}/${tag!.id}/merge`, { method: "POST", json: { intoId: target } }),
    invalidate: [["tags-admin"]],
    revalidatePublic: true,
    successMessage: (r) => `Merged. ${r.data.movedEntries} entr${r.data.movedEntries === 1 ? "y" : "ies"} moved.`,
    onSuccess: onClose,
  });
  return (
    <Modal open={tag !== null} onClose={onClose} title={`Merge #${tag?.name}`}>
      <p className="text-sm text-muted">Every entry with this tag gets the tag you pick instead, then this tag is deleted. Nothing is lost.</p>
      <div className="mt-4">
        <Field label="Merge into" htmlFor="merge-target">
          <Select id="merge-target" value={target} onChange={(v) => setTarget(v)}>
            <option value="">Choose a tag…</option>
            {others.data?.filter((t) => t.id !== tag?.id).map((t) => <option key={t.id} value={t.id}>#{t.name} ({t.entryCount})</option>)}
          </Select>
        </Field>
      </div>
      <div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!target || merge.isPending} onClick={() => merge.mutate()}>{merge.isPending ? "Merging…" : "Merge"}</Button></div>
    </Modal>
  );
}
