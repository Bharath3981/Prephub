"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { KindBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, StatusBadge, Table, Td, Th } from "@/components/admin/bits";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { apiFetch } from "@/lib/api/client";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import { moveId, sectionSchema, type SectionValues } from "@/lib/admin/schemas";
import type { CategoryM, SectionM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { slugify } from "@/lib/slug";
import { FormSelect } from "@/components/ui/select";
import { IconButton } from "@/components/ui/icon-button";
import { useTableSort } from "@/lib/admin/sort";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";

const M = "/api/v1/management";

export function SectionsPage({ categoryId }: { categoryId: string }) {
  return (
    <RequirePermission permission="section.view">
      <Content categoryId={categoryId} />
    </RequirePermission>
  );
}

function Content({ categoryId }: { categoryId: string }) {
  const { can } = useAuth();
  const key = ["sections", categoryId];
  const [editing, setEditing] = useState<SectionM | "new" | null>(null);
  const [deleting, setDeleting] = useState<SectionM | null>(null);

  const category = useQuery({ queryKey: ["category", categoryId], queryFn: async () => (await apiFetch<{ category: CategoryM }>(`${M}/categories/${categoryId}`)).data.category });
  const sections = useQuery({ queryKey: key, queryFn: async () => (await apiFetch<{ sections: SectionM[] }>(`${M}/categories/${categoryId}/sections`)).data.sections });

  const reorder = useAdminMutation({
    mutationFn: (ids: string[]) => apiFetch(`${M}/categories/${categoryId}/sections/reorder`, { method: "POST", json: { ids } }),
    invalidate: [key],
    revalidatePublic: true,
  });
  const remove = useAdminMutation({
    mutationFn: (s: SectionM) => apiFetch(`${M}/sections/${s.id}?cascade=true`, { method: "DELETE" }),
    invalidate: [key, ["categories"]],
    revalidatePublic: true,
    successMessage: "Section deleted",
    onSuccess: () => setDeleting(null),
  });

  const table = useTableSort(sections.data ?? [], { name: (s) => s.name, kind: (s) => s.kind, status: (s) => s.status, entries: (s) => s.entryCount });
  if (category.error) return <ErrorBlock error={category.error} retry={category.refetch} />;
  const ids = sections.data?.map((s) => s.id) ?? [];

  return (
    <div>
      <Breadcrumbs items={[{ label: "Content", href: "/admin/content" }, { label: category.data?.name ?? "…" }]} />
      <PageHeader
        title={category.data?.name ?? "Category"}
        description="Sections are the tabs inside a category. Each one holds entries of a single kind."
        actions={can("section.create") && <Button onClick={() => setEditing("new")}>New section</Button>}
      />

      {sections.isLoading && <LoadingBlock />}
      {sections.error && <ErrorBlock error={sections.error} retry={sections.refetch} />}
      {sections.data && sections.data.length === 0 && <EmptyBlock title="No sections yet">Add a section such as “Interview Questions”.</EmptyBlock>}
      {sections.data && sections.data.length > 0 && (
        <Table>
          <thead>
            <tr><SortTh label="Name" sortKey="name" sort={table.sort} onSort={table.toggle} /><SortTh label="Kind" sortKey="kind" sort={table.sort} onSort={table.toggle} /><SortTh label="Status" sortKey="status" sort={table.sort} onSort={table.toggle} /><SortTh label="Entries" sortKey="entries" sort={table.sort} onSort={table.toggle} /><Th className="text-right">Actions</Th></tr>
          </thead>
          <tbody>
            {table.rows.map((s, i) => (
              <tr key={s.id}>
                <Td>
                  <Link href={`/admin/content/sections/${s.id}`} className="font-medium text-accent hover:underline">{s.name}</Link>
                  <div className="text-xs text-muted">/{category.data?.slug}/{s.slug}</div>
                </Td>
                <Td><KindBadge kind={s.kind} /></Td>
                <Td><StatusBadge status={s.status} /></Td>
                <Td>{s.entryCount}</Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1">
                    {can("section.edit") && (
                      <>
                        <IconButton label={`Move ${s.name} up`} icon={<ArrowUpIcon />} disabled={table.sort !== null || i === 0 || reorder.isPending} title={table.sort ? "Clear the sorting to change the order" : undefined} onClick={() => reorder.mutate(moveId(ids, i, -1))} />
                        <IconButton label={`Move ${s.name} down`} icon={<ArrowDownIcon />} disabled={table.sort !== null || i === sections.data.length - 1 || reorder.isPending} title={table.sort ? "Clear the sorting to change the order" : undefined} onClick={() => reorder.mutate(moveId(ids, i, 1))} />
                        <IconButton label={`Edit ${s.name}`} icon={<PencilIcon />} onClick={() => setEditing(s)} />
                      </>
                    )}
                    {can("section.delete") && <IconButton label={`Delete ${s.name}`} icon={<TrashIcon />} tone="danger" onClick={() => setDeleting(s)} />}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <SectionModal categoryId={categoryId} target={editing} invalidateKey={key} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting?.name}”?`}
        message={deleting && deleting.entryCount > 0 ? <>This also deletes its <strong>{deleting.entryCount}</strong> entr{deleting.entryCount === 1 ? "y" : "ies"}. This cannot be undone.</> : "This section is empty."}
        confirmLabel="Delete section"
        danger
        busy={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

function SectionModal({ categoryId, target, invalidateKey, onClose }: { categoryId: string; target: SectionM | "new" | null; invalidateKey: string[]; onClose: () => void }) {
  const creating = target === "new";
  const section = target && target !== "new" ? target : null;
  const [formError, setFormError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { register, handleSubmit, reset, setValue, setError, watch, control, formState: { errors } } = useForm<SectionValues>({ resolver: zodResolver(sectionSchema) });

  useEffect(() => {
    if (!target) return;
    setFormError(null);
    setSlugTouched(!creating);
    reset(section ? { name: section.name, slug: section.slug, description: section.description ?? "", kind: section.kind, status: section.status } : { name: "", slug: "", description: "", kind: "QUESTION", status: "DRAFT" });
  }, [target, creating, section, reset]);

  const name = watch("name");
  useEffect(() => {
    if (creating && !slugTouched) setValue("slug", slugify(name ?? ""));
  }, [name, creating, slugTouched, setValue]);

  const kindLocked = !creating && (section?.entryCount ?? 0) > 0; // the API refuses kind changes once there are entries

  const save = useAdminMutation({
    mutationFn: (v: SectionValues) => {
      const body = { ...v, description: v.description || null };
      return creating
        ? apiFetch(`${M}/categories/${categoryId}/sections`, { method: "POST", json: body })
        : apiFetch(`${M}/sections/${section!.id}`, { method: "PATCH", json: kindLocked ? { ...body, kind: undefined } : body });
    },
    invalidate: [invalidateKey, ["categories"]],
    revalidatePublic: true,
    successMessage: creating ? "Section created" : "Section saved",
    onSuccess: onClose,
    onError: (err) => setFormError(applyApiError(err, setError, ["name", "slug", "description", "kind", "status"]) ?? errorMessage(err)),
  });

  return (
    <Modal open={target !== null} onClose={onClose} title={creating ? "New section" : "Edit section"}>
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Name" htmlFor="s-name" error={errors.name?.message}><Input id="s-name" autoFocus aria-invalid={!!errors.name} {...register("name")} /></Field>
        <Field label="Address (slug)" htmlFor="s-slug" error={errors.slug?.message} hint="Only has to be unique inside this category.">
          <Input id="s-slug" aria-invalid={!!errors.slug} {...register("slug", { onChange: () => setSlugTouched(true) })} />
        </Field>
        <Field label="Description" htmlFor="s-desc" error={errors.description?.message}><Textarea id="s-desc" rows={2} {...register("description")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kind of content" htmlFor="s-kind" error={errors.kind?.message} hint={kindLocked ? "Locked: this section already has entries." : "Decides the layout and the extra fields."}>
            <FormSelect id="s-kind" disabled={kindLocked} control={control} name="kind">
              <option value="CONCEPT">Concepts (explanations)</option>
              <option value="QUESTION">Interview questions</option>
              <option value="EXAMPLE">Real-world examples</option>
            </FormSelect>
          </Field>
          <Field label="Status" htmlFor="s-status" error={errors.status?.message}>
            <FormSelect id="s-status" control={control} name="status"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></FormSelect>
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button>
        </div>
      </form>
    </Modal>
  );
}
