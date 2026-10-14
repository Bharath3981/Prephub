"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, StatusBadge, Table, Td, Th } from "@/components/admin/bits";
import { apiFetch } from "@/lib/api/client";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import { categorySchema, moveId, type CategoryValues } from "@/lib/admin/schemas";
import type { CategoryM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { slugify } from "@/lib/slug";
import { FormSelect } from "@/components/ui/select";
import { IconButton } from "@/components/ui/icon-button";
import { useTableSort } from "@/lib/admin/sort";
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, TrashIcon } from "@/components/ui/icons";

const KEY = ["categories"];
const BASE = "/api/v1/management/categories";

export function CategoriesPage() {
  return (
    <RequirePermission permission="category.view">
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const { can } = useAuth();
  const [editing, setEditing] = useState<CategoryM | "new" | null>(null);
  const [deleting, setDeleting] = useState<CategoryM | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: KEY,
    queryFn: async () => (await apiFetch<{ categories: CategoryM[] }>(`${BASE}?limit=100`)).data.categories,
  });

  const reorder = useAdminMutation({
    mutationFn: (ids: string[]) => apiFetch(`${BASE}/reorder`, { method: "POST", json: { ids } }),
    invalidate: [KEY],
    revalidatePublic: true,
  });
  const remove = useAdminMutation({
    mutationFn: (c: CategoryM) => apiFetch(`${BASE}/${c.id}?cascade=true`, { method: "DELETE" }),
    invalidate: [KEY],
    revalidatePublic: true,
    successMessage: "Category deleted",
    onSuccess: () => setDeleting(null),
  });

  const ids = data?.map((c) => c.id) ?? [];
  const table = useTableSort(data ?? [], { name: (c) => c.name, status: (c) => c.status, visibility: (c) => c.visibility, sections: (c) => c.sectionCount });

  return (
    <div>
      <PageHeader
        title="Content"
        description="Each category is a page on the site (for example JavaScript). Open one to manage its sections and entries."
        actions={can("category.create") && <Button onClick={() => setEditing("new")}>New category</Button>}
      />

      {isLoading && <LoadingBlock />}
      {error && <ErrorBlock error={error} retry={refetch} />}
      {data && data.length === 0 && <EmptyBlock title="No categories yet">Create the first one to start adding content.</EmptyBlock>}
      {data && data.length > 0 && (
        <Table>
          <thead>
            <tr>
              <SortTh label="Name" sortKey="name" sort={table.sort} onSort={table.toggle} />
              <SortTh label="Status" sortKey="status" sort={table.sort} onSort={table.toggle} />
              <SortTh label="Visible to" sortKey="visibility" sort={table.sort} onSort={table.toggle} />
              <SortTh label="Sections" sortKey="sections" sort={table.sort} onSort={table.toggle} />
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((c, i) => (
              <tr key={c.id}>
                <Td>
                  <Link href={`/admin/content/${c.id}`} className="font-medium text-accent hover:underline">
                    {c.name}
                  </Link>
                  <div className="text-xs text-muted">/{c.slug}</div>
                </Td>
                <Td><StatusBadge status={c.status} /></Td>
                <Td><StatusBadge status={c.visibility} /></Td>
                <Td>{c.sectionCount}</Td>
                <Td className="text-right">
                  <div className="flex justify-end gap-1">
                    {can("category.edit") && (
                      <>
                        <IconButton label={`Move ${c.name} up`} icon={<ArrowUpIcon />} disabled={table.sort !== null || i === 0 || reorder.isPending} title={table.sort ? "Clear the sorting to change the order" : undefined} onClick={() => reorder.mutate(moveId(ids, i, -1))} />
                        <IconButton label={`Move ${c.name} down`} icon={<ArrowDownIcon />} disabled={table.sort !== null || i === data.length - 1 || reorder.isPending} title={table.sort ? "Clear the sorting to change the order" : undefined} onClick={() => reorder.mutate(moveId(ids, i, 1))} />
                        <IconButton label={`Edit ${c.name}`} icon={<PencilIcon />} onClick={() => setEditing(c)} />
                      </>
                    )}
                    {can("category.delete") && <IconButton label={`Delete ${c.name}`} icon={<TrashIcon />} tone="danger" onClick={() => setDeleting(c)} />}
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <CategoryModal target={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={deleting !== null}
        title={`Delete “${deleting?.name}”?`}
        message={
          deleting && deleting.sectionCount > 0 ? (
            <>This also deletes its <strong>{deleting.sectionCount}</strong> section(s) and <strong>every entry inside them</strong>. This cannot be undone.</>
          ) : (
            "This category is empty, so nothing else is lost."
          )
        }
        confirmLabel="Delete category"
        danger
        busy={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

function CategoryModal({ target, onClose }: { target: CategoryM | "new" | null; onClose: () => void }) {
  const creating = target === "new";
  const category = target && target !== "new" ? target : null;
  const [formError, setFormError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    watch,
    control,
    formState: { errors },
  } = useForm<CategoryValues>({ resolver: zodResolver(categorySchema) });

  // Load the form each time the modal opens (new = blanks, edit = the category's values).
  useEffect(() => {
    if (!target) return;
    setFormError(null);
    setSlugTouched(!creating);
    reset(
      category
        ? { name: category.name, slug: category.slug, description: category.description ?? "", status: category.status, visibility: category.visibility }
        : { name: "", slug: "", description: "", status: "DRAFT", visibility: "DRAFT" },
    );
  }, [target, creating, category, reset]);

  const name = watch("name");
  useEffect(() => {
    if (creating && !slugTouched) setValue("slug", slugify(name ?? ""), { shouldValidate: false });
  }, [name, creating, slugTouched, setValue]);

  const save = useAdminMutation({
    mutationFn: (v: CategoryValues) => {
      const body = { ...v, description: v.description || null };
      return creating ? apiFetch(BASE, { method: "POST", json: body }) : apiFetch(`${BASE}/${category!.id}`, { method: "PATCH", json: body });
    },
    invalidate: [KEY],
    revalidatePublic: true,
    successMessage: creating ? "Category created" : "Category saved",
    onSuccess: onClose,
    onError: (err) => setFormError(applyApiError(err, setError, ["name", "slug", "description", "status", "visibility"]) ?? errorMessage(err)),
  });

  return (
    <Modal open={target !== null} onClose={onClose} title={creating ? "New category" : "Edit category"}>
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Name" htmlFor="c-name" error={errors.name?.message}>
          <Input id="c-name" autoFocus aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Address (slug)" htmlFor="c-slug" error={errors.slug?.message} hint="Becomes the page address: /your-slug. Some words are reserved (admin, api, login…).">
          <Input id="c-slug" aria-invalid={!!errors.slug} {...register("slug", { onChange: () => setSlugTouched(true) })} />
        </Field>
        <Field label="Description" htmlFor="c-desc" error={errors.description?.message}>
          <Textarea id="c-desc" rows={3} {...register("description")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status" htmlFor="c-status" error={errors.status?.message}>
            <FormSelect id="c-status" control={control} name="status">
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
            </FormSelect>
          </Field>
          <Field label="Who can see it" htmlFor="c-vis" error={errors.visibility?.message}>
            <FormSelect id="c-vis" control={control} name="visibility">
              <option value="DRAFT">Nobody yet (draft)</option>
              <option value="PUBLIC">Everyone</option>
              <option value="AUTHENTICATED">Logged-in users only</option>
            </FormSelect>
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
