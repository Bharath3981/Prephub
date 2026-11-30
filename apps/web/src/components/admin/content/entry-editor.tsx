"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { KindBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { ErrorBlock, LoadingBlock, StatusBadge } from "@/components/admin/bits";
import { MarkdownPreview } from "@/components/admin/markdown-preview";
import { TagsInput } from "@/components/admin/tags-input";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { apiFetch } from "@/lib/api/client";
import type { Kind } from "@/lib/api/types";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import { entrySchema, type EntryValues } from "@/lib/admin/schemas";
import type { CategoryM, EntryDetailM, SectionM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { slugify } from "@/lib/slug";
import { cn, formatDateTime } from "@/lib/utils";
import { FormSelect } from "@/components/ui/select";

const M = "/api/v1/management";
const EMPTY: EntryValues = { title: "", slug: "", summary: "", body: "", difficulty: "", tags: [], followUps: "", readingMinutes: "", scenario: "", language: "", group: "" };

/** Form values -> the `meta` object the API expects for this kind of entry (undefined = nothing to send). */
const buildMeta = (kind: Kind, v: EntryValues): Record<string, unknown> | undefined => {
  let meta: Record<string, unknown> = {};
  if (kind === "QUESTION") {
    const followUps = v.followUps.split("\n").map((s) => s.trim()).filter(Boolean);
    if (followUps.length) meta = { followUps };
  } else if (kind === "CONCEPT") {
    if (v.readingMinutes) meta = { readingMinutes: Number(v.readingMinutes) };
  } else {
    meta = { ...(v.scenario.trim() && { scenario: v.scenario.trim() }), ...(v.language.trim() && { language: v.language.trim() }) };
  }
  if (v.group.trim()) meta.group = v.group.trim(); // the heading in the section's side panel (any kind)
  return Object.keys(meta).length ? meta : undefined;
};

const toFormValues = (e: EntryDetailM): EntryValues => ({
  title: e.title,
  slug: e.slug,
  summary: e.summary ?? "",
  body: e.body,
  difficulty: e.difficulty ?? "",
  tags: e.tags.map((t) => t.name),
  followUps: Array.isArray(e.meta?.followUps) ? (e.meta.followUps as string[]).join("\n") : "",
  readingMinutes: typeof e.meta?.readingMinutes === "number" ? String(e.meta.readingMinutes) : "",
  scenario: typeof e.meta?.scenario === "string" ? e.meta.scenario : "",
  language: typeof e.meta?.language === "string" ? e.meta.language : "",
  group: typeof e.meta?.group === "string" ? e.meta.group : "",
});

export function EntryEditor({ entryId, sectionId }: { entryId: string; sectionId?: string }) {
  return (
    <RequirePermission permission="entry.view">
      <Editor entryId={entryId} sectionId={sectionId} />
    </RequirePermission>
  );
}

function Editor({ entryId, sectionId: sectionIdParam }: { entryId: string; sectionId?: string }) {
  const isNew = entryId === "new";
  const router = useRouter();
  const { can } = useAuth();
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  const entry = useQuery({ queryKey: ["entry", entryId], enabled: !isNew, queryFn: async () => (await apiFetch<{ entry: EntryDetailM }>(`${M}/entries/${entryId}`)).data.entry });
  const sectionId = isNew ? sectionIdParam : entry.data?.sectionId;
  const section = useQuery({ queryKey: ["section", sectionId], enabled: !!sectionId, queryFn: async () => (await apiFetch<{ section: SectionM }>(`${M}/sections/${sectionId}`)).data.section });
  const category = useQuery({ queryKey: ["category", section.data?.categoryId], enabled: !!section.data, queryFn: async () => (await apiFetch<{ category: CategoryM }>(`${M}/categories/${section.data!.categoryId}`)).data.category });

  const { register, handleSubmit, reset, setValue, setError, watch, control, formState: { errors, isDirty } } = useForm<EntryValues>({ resolver: zodResolver(entrySchema), defaultValues: EMPTY });

  // Fill the form when the entry arrives (and again after a save, so isDirty resets).
  useEffect(() => {
    if (entry.data) reset(toFormValues(entry.data));
  }, [entry.data, reset]);

  const title = watch("title");
  const body = watch("body");
  useEffect(() => {
    if (isNew && !slugTouched) setValue("slug", slugify(title ?? "", 80));
  }, [title, isNew, slugTouched, setValue]);

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  const kind = section.data?.kind ?? entry.data?.kind;
  const listPath = sectionId ? `/admin/content/sections/${sectionId}` : "/admin/content";

  const save = useAdminMutation({
    mutationFn: async (v: EntryValues) => {
      const meta = kind ? buildMeta(kind, v) : undefined;
      const common = { title: v.title, slug: v.slug, summary: v.summary || null, body: v.body, tags: v.tags };
      if (isNew) {
        return (await apiFetch<{ entry: EntryDetailM }>(`${M}/sections/${sectionId}/entries`, {
          method: "POST",
          json: { ...common, ...(kind === "QUESTION" && v.difficulty && { difficulty: v.difficulty }), ...(meta && { meta }) },
        })).data.entry;
      }
      return (await apiFetch<{ entry: EntryDetailM }>(`${M}/entries/${entryId}`, {
        method: "PATCH",
        json: { ...common, ...(kind === "QUESTION" && { difficulty: v.difficulty || null }), meta: meta ?? null },
      })).data.entry;
    },
    invalidate: [["entries"], ["entry"], ["sections"], ["tags-admin"]],
    revalidatePublic: true,
    successMessage: isNew ? "Entry created as a draft" : "Entry saved",
    onSuccess: (saved) => {
      if (isNew) router.replace(`/admin/content/entries/${saved.id}`);
    },
    onError: (err) => setFormError(applyApiError(err, setError, ["title", "slug", "summary", "body", "difficulty", "tags"]) ?? errorMessage(err)),
  });

  const publish = useAdminMutation({
    mutationFn: (action: "publish" | "unpublish") => apiFetch(`${M}/entries/${entryId}/${action}`, { method: "POST" }),
    invalidate: [["entry", entryId], ["entries"], ["sections"]],
    revalidatePublic: true,
    successMessage: "Status updated",
  });
  const remove = useAdminMutation({
    mutationFn: () => apiFetch(`${M}/entries/${entryId}`, { method: "DELETE" }),
    invalidate: [["entries"], ["sections"], ["categories"]],
    revalidatePublic: true,
    successMessage: "Entry deleted",
    onSuccess: () => router.replace(listPath),
  });

  if (isNew && !sectionIdParam) return <Alert tone="danger">Open this page from a section (“New entry”).</Alert>;
  if (entry.error) return <ErrorBlock error={entry.error} retry={entry.refetch} />;
  // Without the section a new entry has no kind, so there is no form to show. A saved entry knows its own kind, and
  // replacing its form because of a later section error would lose what was typed.
  if (section.error && !kind) return <ErrorBlock error={section.error} retry={section.refetch} />;
  if ((!isNew && entry.isLoading) || section.isLoading || !kind) return <LoadingBlock />;

  const current = entry.data;
  const canSave = isNew ? can("entry.create") : can("entry.edit");

  return (
    <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate>
      <Breadcrumbs
        items={[
          { label: "Content", href: "/admin/content" },
          { label: category.data?.name ?? "…", href: category.data ? `/admin/content/${category.data.id}` : undefined },
          { label: section.data?.name ?? "…", href: listPath },
          { label: isNew ? "New entry" : (current?.title ?? "…") },
        ]}
      />
      <PageHeader
        title={isNew ? "New entry" : "Edit entry"}
        actions={
          <>
            <Link href={listPath} className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2">Back to list</Link>
            {canSave && <Button type="submit" disabled={save.isPending || (!isNew && !isDirty)}>{save.isPending ? "Saving…" : isNew ? "Create draft" : "Save changes"}</Button>}
          </>
        }
      />
      {formError && <Alert tone="danger" className="mb-4">{formError}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <Field label="Title" htmlFor="title" error={errors.title?.message}>
            <Input id="title" autoFocus={isNew} aria-invalid={!!errors.title} {...register("title")} />
          </Field>
          <Field label="Address (slug)" htmlFor="slug" error={errors.slug?.message} hint="Unique inside the section. Changing it changes the page address.">
            <Input id="slug" aria-invalid={!!errors.slug} {...register("slug", { onChange: () => setSlugTouched(true) })} />
          </Field>
          <Field label="One-line summary" htmlFor="summary" error={errors.summary?.message} hint="Shown on cards and in search results.">
            <Textarea id="summary" rows={2} {...register("summary")} />
          </Field>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="body" className="text-sm font-medium">Content (Markdown)</label>
              <div role="tablist" className="inline-flex rounded-lg border border-border p-0.5 text-sm">
                {(["write", "preview"] as const).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-md px-3 py-1 capitalize", tab === t ? "bg-accent-soft text-accent-strong" : "text-muted")}>{t}</button>
                ))}
              </div>
            </div>
            {/* Both stay mounted so switching tabs never loses the cursor or the text */}
            <div hidden={tab !== "write"}>
              <Textarea id="body" rows={22} spellCheck aria-invalid={!!errors.body} className="font-mono" {...register("body")} />
              {errors.body && <p role="alert" className="mt-1 text-xs text-danger">{errors.body.message}</p>}
              <p className="mt-1 text-xs text-muted">{body.length.toLocaleString()} / 50,000 characters. Supports headings, lists, tables and fenced code blocks.</p>
            </div>
            {tab === "preview" && (
              <Card className="min-h-64 p-5"><MarkdownPreview markdown={body} /></Card>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          {!isNew && current && (
            <Card className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <StatusBadge status={current.status} />
              </div>
              <p className="text-xs text-muted">
                {current.publishedAt ? `First published ${formatDateTime(current.publishedAt)}.` : "Not published yet."} Last updated {formatDateTime(current.updatedAt)}.
              </p>
              {can("entry.publish") && (
                <Button type="button" variant={current.status === "PUBLISHED" ? "warning-soft" : "primary"} className="w-full" disabled={publish.isPending || isDirty} onClick={() => publish.mutate(current.status === "PUBLISHED" ? "unpublish" : "publish")}>
                  {current.status === "PUBLISHED" ? "Unpublish (back to draft)" : "Publish"}
                </Button>
              )}
              {isDirty && <p className="text-xs text-warning">Save your changes before publishing.</p>}
            </Card>
          )}

          <Card className="space-y-4 p-4">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Kind</span><KindBadge kind={kind} /></div>
            <Field label="Side-panel group" htmlFor="group" error={errors.group?.message} hint="Optional heading this entry is listed under in its section's side panel, for example “Security”.">
              <Input id="group" placeholder="e.g. Database" {...register("group")} />
            </Field>
            {kind === "QUESTION" && (
              <>
                <Field label="Difficulty" htmlFor="difficulty" error={errors.difficulty?.message}>
                  <FormSelect id="difficulty" control={control} name="difficulty">
                    <option value="">Not set</option><option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
                  </FormSelect>
                </Field>
                <Field label="Follow-up questions" htmlFor="followUps" error={errors.followUps?.message} hint="One per line, up to 10.">
                  <Textarea id="followUps" rows={4} {...register("followUps")} />
                </Field>
              </>
            )}
            {kind === "CONCEPT" && (
              <Field label="Reading time (minutes)" htmlFor="readingMinutes" error={errors.readingMinutes?.message}>
                <Input id="readingMinutes" inputMode="numeric" {...register("readingMinutes")} />
              </Field>
            )}
            {kind === "EXAMPLE" && (
              <>
                <Field label="Scenario" htmlFor="scenario" error={errors.scenario?.message}><Textarea id="scenario" rows={3} {...register("scenario")} /></Field>
                <Field label="Language" htmlFor="language" error={errors.language?.message}><Input id="language" placeholder="typescript" {...register("language")} /></Field>
              </>
            )}
          </Card>

          <Card className="p-4">
            <Field label="Tags" htmlFor="tags" error={errors.tags?.message as string | undefined} hint="Press Enter after each tag. New tags are created automatically.">
              <Controller control={control} name="tags" render={({ field }) => <TagsInput id="tags" value={field.value} onChange={field.onChange} />} />
            </Field>
          </Card>

          {!isNew && can("entry.delete") && (
            <Button type="button" variant="danger-soft" className="w-full" onClick={() => setConfirmDelete(true)}>Delete this entry</Button>
          )}
        </aside>
      </div>

      <ConfirmDialog open={confirmDelete} title="Delete this entry?" message="It is removed for good, including its links to other entries." confirmLabel="Delete entry" danger busy={remove.isPending} onConfirm={() => remove.mutate()} onClose={() => setConfirmDelete(false)} />
    </form>
  );
}
