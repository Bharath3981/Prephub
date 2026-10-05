"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PageHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { ErrorBlock, LoadingBlock } from "@/components/admin/bits";
import { apiFetch } from "@/lib/api/client";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import type { PermissionM, RoleM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { IconButton } from "@/components/ui/icon-button";
import { PencilIcon, TrashIcon } from "@/components/ui/icons";

const BASE = "/api/v1/management";
const roleSchema = z.object({
  name: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z0-9_]{2,29}$/, "3-30 characters: letters, digits, underscores; start with a letter"),
  description: z.string().trim().max(200),
  permissionKeys: z.array(z.string()).min(1, "Choose at least one permission"),
});
type RoleValues = z.infer<typeof roleSchema>;

export function RolesPage() {
  return (
    <RequirePermission anyOf={["role.manage", "user.manage"]}>
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const { can } = useAuth();
  const manage = can("role.manage");
  const [editing, setEditing] = useState<RoleM | "new" | null>(null);
  const [deleting, setDeleting] = useState<RoleM | null>(null);
  const roles = useQuery({ queryKey: ["roles"], queryFn: async () => (await apiFetch<{ roles: RoleM[] }>(`${BASE}/roles`)).data.roles });
  const remove = useAdminMutation({ mutationFn: (r: RoleM) => apiFetch(`${BASE}/roles/${r.id}`, { method: "DELETE" }), invalidate: [["roles"]], successMessage: "Role deleted", onSuccess: () => setDeleting(null) });

  return (
    <div>
      <PageHeader title="Roles" description="A role is a bundle of permissions. Changes apply to everyone with the role on their next request." actions={manage && <Button onClick={() => setEditing("new")}>New role</Button>} />
      {roles.isLoading && <LoadingBlock />}
      {roles.error && <ErrorBlock error={roles.error} retry={roles.refetch} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {roles.data?.map((r) => (
          <Card key={r.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-semibold">{r.name}{r.isSystem && <Badge tone="accent">Built-in</Badge>}</h2>
                <p className="mt-0.5 text-sm text-muted">{r.description ?? "No description"} · {r.userCount} user{r.userCount === 1 ? "" : "s"}</p>
              </div>
              {manage && (
                <div className="flex gap-1">
                  <IconButton label={`Edit role ${r.name}`} icon={<PencilIcon />} onClick={() => setEditing(r)} />
                  {!r.isSystem && <IconButton label={`Delete role ${r.name}`} icon={<TrashIcon />} tone="danger" onClick={() => setDeleting(r)} />}
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">{r.permissions.map((p) => <Badge key={p}>{p}</Badge>)}</div>
          </Card>
        ))}
      </div>
      <RoleModal target={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog open={deleting !== null} title={`Delete role ${deleting?.name}?`} message={deleting && deleting.userCount > 0 ? "This role is still assigned to users, so the server will refuse. Move them to another role first." : "No users have this role."} confirmLabel="Delete role" danger busy={remove.isPending} onConfirm={() => deleting && remove.mutate(deleting)} onClose={() => setDeleting(null)} />
    </div>
  );
}

function RoleModal({ target, onClose }: { target: RoleM | "new" | null; onClose: () => void }) {
  const { user } = useAuth();
  const mine = useMemo(() => new Set(user?.permissions ?? []), [user]);
  const creating = target === "new";
  const role = target && target !== "new" ? target : null;
  const [formError, setFormError] = useState<string | null>(null);
  const permissions = useQuery({ queryKey: ["permissions"], enabled: target !== null, queryFn: async () => (await apiFetch<{ permissions: PermissionM[] }>(`${BASE}/permissions`)).data.permissions });
  const { register, handleSubmit, reset, setError, control, formState: { errors } } = useForm<RoleValues>({ resolver: zodResolver(roleSchema) });

  useEffect(() => {
    if (!target) return;
    setFormError(null);
    reset(role ? { name: role.name, description: role.description ?? "", permissionKeys: role.permissions } : { name: "", description: "", permissionKeys: ["admin.access"] });
  }, [target, role, reset]);

  const save = useAdminMutation({
    mutationFn: (v: RoleValues) => creating
      ? apiFetch(`${BASE}/roles`, { method: "POST", json: { ...v, description: v.description || null } })
      : apiFetch(`${BASE}/roles/${role!.id}`, { method: "PATCH", json: { description: v.description || null, permissionKeys: v.permissionKeys } }),
    invalidate: [["roles"], ["users"]],
    successMessage: creating ? "Role created" : "Role saved",
    onSuccess: onClose,
    onError: (err) => setFormError(applyApiError(err, setError, ["name", "description", "permissionKeys"]) ?? errorMessage(err)),
  });

  // Group "entry.edit", "entry.create" ... by their area for a readable list.
  const groups = useMemo(() => {
    const map = new Map<string, PermissionM[]>();
    for (const p of permissions.data ?? []) map.set(p.key.split(".")[0]!, [...(map.get(p.key.split(".")[0]!) ?? []), p]);
    return [...map.entries()];
  }, [permissions.data]);

  return (
    <Modal open={target !== null} onClose={onClose} title={creating ? "New role" : `Edit ${role?.name}`}>
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        {creating && <Field label="Name" htmlFor="r-name" error={errors.name?.message} hint="Upper-case letters, digits and underscores, for example REVIEWER."><Input id="r-name" autoFocus {...register("name")} /></Field>}
        <Field label="Description" htmlFor="r-desc" error={errors.description?.message}><Textarea id="r-desc" rows={2} {...register("description")} /></Field>
        <div>
          <p className="mb-2 text-sm font-medium">Permissions</p>
          {role?.isSystem && <p className="mb-2 text-xs text-muted">Built-in role: permissions can be added but never removed.</p>}
          {errors.permissionKeys && <p role="alert" className="mb-2 text-xs text-danger">{errors.permissionKeys.message}</p>}
          <Controller control={control} name="permissionKeys" render={({ field }) => (
            <div className="max-h-72 space-y-3 overflow-y-auto rounded-lg border border-border p-3">
              {groups.map(([area, items]) => (
                <fieldset key={area}>
                  <legend className="text-xs font-semibold uppercase tracking-wide text-muted">{area}</legend>
                  <div className="mt-1 grid gap-1 sm:grid-cols-2">
                    {items.map((p) => {
                      const checked = field.value?.includes(p.key) ?? false;
                      const lockedOn = !!role?.isSystem && role.permissions.includes(p.key); // cannot remove from a built-in role
                      const cannotGrant = !checked && !mine.has(p.key); // you cannot hand out what you do not hold
                      return (
                        <label key={p.key} className={`flex items-start gap-2 rounded px-1.5 py-1 text-sm ${cannotGrant || lockedOn ? "opacity-60" : ""}`} title={p.description ?? undefined}>
                          <input type="checkbox" checked={checked} disabled={lockedOn || cannotGrant} onChange={(e) => field.onChange(e.target.checked ? [...(field.value ?? []), p.key] : (field.value ?? []).filter((k) => k !== p.key))} className="mt-1" />
                          <span><span className="font-mono text-xs">{p.key}</span><span className="block text-xs text-muted">{p.description}</span></span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>
          )} />
        </div>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</Button></div>
      </form>
    </Modal>
  );
}
