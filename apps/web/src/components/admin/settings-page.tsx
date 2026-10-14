"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { RequirePermission } from "@/components/admin/require-permission";
import { ErrorBlock, LoadingBlock } from "@/components/admin/bits";
import { apiFetch } from "@/lib/api/client";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import { useAuth } from "@/lib/auth/auth-context";
import type { SettingM } from "@/lib/admin/types";
import { FormSelect } from "@/components/ui/select";

const BASE = "/api/v1/management/settings";

const schema = z
  .object({
    siteName: z.string().trim().min(1, "Enter a name").max(60),
    tagline: z.string().trim().max(160, "At most 160 characters"),
    contactEmail: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
    featured: z.string().refine((v) => /^\d+$/.test(v) && +v >= 1 && +v <= 24, "A whole number from 1 to 24"),
    announcementEnabled: z.boolean(),
    announcementMessage: z.string().trim().max(300, "At most 300 characters"),
    announcementLevel: z.enum(["info", "warning"]),
    internalNote: z.string().trim().max(500),
  })
  .refine((v) => !v.announcementEnabled || v.announcementMessage.length > 0, { path: ["announcementMessage"], message: "Write the message to show" });
type Values = z.infer<typeof schema>;

type Announcement = { enabled: boolean; message: string; level: "info" | "warning" };
const get = (list: SettingM[], key: string) => list.find((s) => s.key === key)?.value;

const toValues = (list: SettingM[]): Values => {
  const banner = get(list, "site.announcement") as Announcement;
  return {
    siteName: String(get(list, "site.name")),
    tagline: String(get(list, "site.tagline")),
    contactEmail: String(get(list, "site.contactEmail")),
    featured: String(get(list, "home.featuredCategories")),
    announcementEnabled: banner.enabled,
    announcementMessage: banner.message,
    announcementLevel: banner.level,
    internalNote: String(get(list, "admin.internalNote")),
  };
};

/** Form values -> { setting key: new value }, so only changed settings are sent. */
const toPayload = (v: Values): Record<string, unknown> => ({
  "site.name": v.siteName,
  "site.tagline": v.tagline,
  "site.contactEmail": v.contactEmail,
  "home.featuredCategories": Number(v.featured),
  "site.announcement": { enabled: v.announcementEnabled, message: v.announcementMessage, level: v.announcementLevel },
  "admin.internalNote": v.internalNote,
});

export function SettingsPage() {
  return (
    <RequirePermission permission="settings.view">
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const { can } = useAuth();
  const canEdit = can("settings.manage"); // settings.view alone is read only
  const [formError, setFormError] = useState<string | null>(null);
  const settings = useQuery({ queryKey: ["settings"], queryFn: async () => (await apiFetch<{ settings: SettingM[] }>(BASE)).data.settings });
  const { register, handleSubmit, reset, watch, control, formState: { errors, isDirty } } = useForm<Values>({ resolver: zodResolver(schema) });
  useEffect(() => { if (settings.data) reset(toValues(settings.data)); }, [settings.data, reset]);

  const save = useAdminMutation({
    mutationFn: (values: Record<string, unknown>) => apiFetch(BASE, { method: "PATCH", json: { values } }),
    invalidate: [["settings"]],
    revalidatePublic: true, // the site name and banner appear on every public page
    successMessage: "Settings saved",
    onError: (err) => setFormError(errorMessage(err)),
  });

  if (settings.isLoading) return <LoadingBlock />;
  if (settings.error || !settings.data) return <ErrorBlock error={settings.error} retry={settings.refetch} />;
  const list = settings.data;
  const banner = watch("announcementEnabled");

  const onSubmit = handleSubmit((v) => {
    setFormError(null);
    const next = toPayload(v);
    const current = toPayload(toValues(list));
    const changed = Object.fromEntries(Object.entries(next).filter(([k, val]) => JSON.stringify(val) !== JSON.stringify(current[k])));
    if (Object.keys(changed).length === 0) return;
    save.mutate(changed);
  });

  /** One setting back to its default: the API treats null as "delete my change". */
  const resetOne = (key: string) => save.mutate({ [key]: null });
  const Meta = ({ k }: { k: string }) => {
    const s = list.find((x) => x.key === k)!;
    return (
      <span className="ml-2 inline-flex items-center gap-2 text-xs font-normal">
        {!s.isDefault && <Badge tone="accent">Changed</Badge>}
        {!s.public && <Badge tone="warning">Private</Badge>}
        {canEdit && !s.isDefault && <button type="button" onClick={() => resetOne(k)} className="text-accent hover:underline">Reset to default</button>}
      </span>
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-2xl">
      <PageHeader title="Settings" description="Site-wide values. Public ones appear on the website within seconds of saving." actions={canEdit ? <Button type="submit" disabled={save.isPending || !isDirty}>{save.isPending ? "Saving…" : "Save changes"}</Button> : undefined} />
      {formError && <Alert tone="danger" className="mb-4">{formError}</Alert>}

      <fieldset disabled={!canEdit} className="contents">
      <Card className="space-y-5 p-5">
        <Field label="Site name" htmlFor="siteName" error={errors.siteName?.message}>
          <><Input id="siteName" {...register("siteName")} /><Meta k="site.name" /></>
        </Field>
        <Field label="Tagline" htmlFor="tagline" error={errors.tagline?.message} hint="The line under the name on the home page.">
          <><Input id="tagline" {...register("tagline")} /><Meta k="site.tagline" /></>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Contact email" htmlFor="contactEmail" error={errors.contactEmail?.message} hint="Shown in the footer. Empty hides it.">
            <><Input id="contactEmail" type="email" {...register("contactEmail")} /><Meta k="site.contactEmail" /></>
          </Field>
          <Field label="Categories on the home page" htmlFor="featured" error={errors.featured?.message}>
            <><Input id="featured" inputMode="numeric" {...register("featured")} /><Meta k="home.featuredCategories" /></>
          </Field>
        </div>
      </Card>

      <Card className="mt-6 space-y-4 p-5">
        <div>
          <h2 className="font-semibold">Announcement banner<Meta k="site.announcement" /></h2>
          <p className="text-sm text-muted">A message shown above every public page, for example planned maintenance.</p>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("announcementEnabled")} /> Show the banner</label>
        <fieldset disabled={!banner} className="space-y-4 disabled:opacity-50">
          <Field label="Message" htmlFor="announcementMessage" error={errors.announcementMessage?.message}><Textarea id="announcementMessage" rows={2} {...register("announcementMessage")} /></Field>
          <Field label="Style" htmlFor="announcementLevel"><FormSelect id="announcementLevel" control={control} name="announcementLevel"><option value="info">Information</option><option value="warning">Warning</option></FormSelect></Field>
        </fieldset>
      </Card>

      <Card className="mt-6 p-5">
        <Field label="Internal note" htmlFor="internalNote" error={errors.internalNote?.message} hint="For staff only. Never shown on the public site.">
          <><Textarea id="internalNote" rows={3} {...register("internalNote")} /><Meta k="admin.internalNote" /></>
        </Field>
      </Card>
      </fieldset>
    </form>
  );
}
