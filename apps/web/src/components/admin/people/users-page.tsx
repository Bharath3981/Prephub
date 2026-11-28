"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm, type Control } from "react-hook-form";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, StatusBadge, Table, Td, Th } from "@/components/admin/bits";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiFetch } from "@/lib/api/client";
import type { PaginationMeta } from "@/lib/api/types";
import { errorMessage, useAdminMutation } from "@/lib/admin/hooks";
import type { RoleM, UserM } from "@/lib/admin/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { formatDateTime } from "@/lib/utils";
import { FormSelect, Select } from "@/components/ui/select";
import { IconButton } from "@/components/ui/icon-button";
import { useTableSort } from "@/lib/admin/sort";
import { BanIcon, CheckCircleIcon, KeyIcon, LogOutIcon, ShieldIcon } from "@/components/ui/icons";
import { CopyLink } from "@/components/ui/copy-link";

const BASE = "/api/v1/management/users";
const inviteSchema = z.object({ email: z.string().trim().min(1, "Enter an email").email("Enter a valid email"), name: z.string().trim().min(1, "Enter a name").max(80), roleId: z.string().min(1, "Choose a role") });
type InviteValues = z.infer<typeof inviteSchema>;

export function UsersPage() {
  return (
    <RequirePermission anyOf={["user.manage", "user.view"]}>
      <Content />
    </RequirePermission>
  );
}

/** A role you may hand out: every permission it has is one you hold yourself (the API enforces the same rule). */
const assignable = (role: RoleM, mine: string[]) => role.permissions.every((p) => mine.includes(p));

function Content() {
  const { user: me, can } = useAuth();
  const canManage = can("user.manage"); // user.view alone is read only: no invite, role change, disable
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debounced = useDebouncedValue(search.trim(), 300);
  const [inviting, setInviting] = useState(false);
  const [changing, setChanging] = useState<UserM | null>(null);
  const [resetting, setResetting] = useState<UserM | null>(null);
  const [confirm, setConfirm] = useState<{ user: UserM; action: "disable" | "revoke-sessions" } | null>(null);

  const qs = new URLSearchParams({ page: String(page), limit: "20" });
  if (status) qs.set("status", status);
  if (debounced) qs.set("search", debounced);
  const users = useQuery({ queryKey: ["users", page, status, debounced], queryFn: () => apiFetch<{ users: UserM[] }>(`${BASE}?${qs}`), placeholderData: (p) => p });
  const roles = useQuery({ queryKey: ["roles"], queryFn: async () => (await apiFetch<{ roles: RoleM[] }>("/api/v1/management/roles")).data.roles, enabled: canManage });

  const act = useAdminMutation({
    mutationFn: (v: { id: string; action: "enable" | "disable" | "revoke-sessions" }) => apiFetch(`${BASE}/${v.id}/${v.action}`, { method: "POST" }),
    invalidate: [["users"], ["roles"]],
    successMessage: "Done",
    onSuccess: () => setConfirm(null),
  });

  const rows = users.data?.data.users ?? [];
  const table = useTableSort(rows, { user: (u) => u.name, role: (u) => u.role.name, status: (u) => u.status, sessions: (u) => u.activeSessions, lastLogin: (u) => u.lastLoginAt });
  const meta = users.data?.meta as PaginationMeta | undefined;

  return (
    <div>
      <PageHeader title="Users" description="Staff accounts. New users get an email to choose their own password." actions={canManage ? <Button onClick={() => setInviting(true)}>Invite user</Button> : undefined} />
      <div className="mb-4 flex flex-wrap gap-3">
        <Input aria-label="Search users" placeholder="Search name or email…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="h-9 w-64" />
        <Select aria-label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} className="h-9 w-40">
          <option value="">All users</option><option value="ACTIVE">Active</option><option value="DISABLED">Disabled</option>
        </Select>
      </div>

      {users.isLoading && <LoadingBlock />}
      {users.error && <ErrorBlock error={users.error} retry={users.refetch} />}
      {users.data && rows.length === 0 && <EmptyBlock title="No users match" />}
      {rows.length > 0 && (
        <Table>
          <thead><tr><SortTh label="User" sortKey="user" sort={table.sort} onSort={table.toggle} /><SortTh label="Role" sortKey="role" sort={table.sort} onSort={table.toggle} /><SortTh label="Status" sortKey="status" sort={table.sort} onSort={table.toggle} /><SortTh label="Sessions" sortKey="sessions" sort={table.sort} onSort={table.toggle} /><SortTh label="Last login" sortKey="lastLogin" sort={table.sort} onSort={table.toggle} />{canManage && <Th className="text-right">Actions</Th>}</tr></thead>
          <tbody>
            {table.rows.map((u) => {
              const self = u.id === me?.id;
              return (
                <tr key={u.id}>
                  <Td><span className="font-medium">{u.name}</span>{self && <Badge tone="accent" className="ml-2">You</Badge>}<div className="text-xs text-muted">{u.email}</div></Td>
                  <Td><Badge>{u.role.name}</Badge></Td>
                  <Td><StatusBadge status={u.status} /></Td>
                  <Td>{u.activeSessions}</Td>
                  <Td className="whitespace-nowrap text-muted">{u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"}</Td>
                  {canManage && <Td className="text-right">
                    <div className="flex justify-end gap-1">
                      <IconButton label={`Change role of ${u.name}`} icon={<ShieldIcon />} disabled={self} title={self ? "You cannot change your own role" : undefined} onClick={() => setChanging(u)} />
                      {u.status === "ACTIVE"
                        ? <IconButton label={`Disable ${u.name}`} icon={<BanIcon />} tone="danger" disabled={self} title={self ? "You cannot disable yourself" : undefined} onClick={() => setConfirm({ user: u, action: "disable" })} />
                        : <IconButton label={`Enable ${u.name}`} icon={<CheckCircleIcon />} tone="accent" onClick={() => act.mutate({ id: u.id, action: "enable" })} />}
                      <IconButton label={`Send ${u.name} a password reset link`} icon={<KeyIcon />} disabled={self || u.status !== "ACTIVE"} title={self ? "Use Change password for your own account" : u.status !== "ACTIVE" ? "Enable the account first" : undefined} onClick={() => setResetting(u)} />
                      <IconButton label={`Log ${u.name} out everywhere`} icon={<LogOutIcon />} disabled={u.activeSessions === 0} onClick={() => setConfirm({ user: u, action: "revoke-sessions" })} />
                    </div>
                  </Td>}
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
      {meta && meta.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</Button>
          <span className="text-muted">Page {meta.page} of {meta.totalPages} · {meta.total} users</span>
          <Button variant="secondary" size="sm" disabled={page >= meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</Button>
        </div>
      )}

      <InviteModal open={inviting} roles={roles.data ?? []} onClose={() => setInviting(false)} />
      <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />
      <ChangeRoleModal user={changing} roles={roles.data ?? []} onClose={() => setChanging(null)} />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.action === "disable" ? `Disable ${confirm.user.name}?` : `Log ${confirm?.user.name} out everywhere?`}
        message={confirm?.action === "disable" ? "They are signed out immediately and cannot log in until you enable the account again." : "All of their devices are signed out. They can log in again with their password."}
        confirmLabel={confirm?.action === "disable" ? "Disable account" : "Log out everywhere"}
        danger
        busy={act.isPending}
        onConfirm={() => confirm && act.mutate({ id: confirm.user.id, action: confirm.action })}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

function RoleSelect({ id, roles, control, currentId }: { id: string; roles: RoleM[]; control: Control<{ roleId: string }>; currentId?: string }) {
  const { user } = useAuth();
  const mine = user?.permissions ?? [];
  return (
    <FormSelect id={id} control={control} name="roleId">
      <option value="">Choose a role…</option>
      {roles.map((r) => {
        const ok = assignable(r, mine) || r.id === currentId;
        return <option key={r.id} value={r.id} disabled={!ok}>{r.name}{!ok ? " (has permissions you lack)" : ""}</option>;
      })}
    </FormSelect>
  );
}

function InviteModal({ open, roles, onClose }: { open: boolean; roles: RoleM[]; onClose: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  // After a successful invite the same modal shows the link to copy (the API always returns it; the same link is emailed).
  const [created, setCreated] = useState<{ name: string; email: string; link: string } | null>(null);
  const { register, handleSubmit, reset, setError, control, formState: { errors } } = useForm<InviteValues>({ resolver: zodResolver(inviteSchema), defaultValues: { email: "", name: "", roleId: "" } });
  useEffect(() => { if (open) { setFormError(null); setCreated(null); reset({ email: "", name: "", roleId: "" }); } }, [open, reset]);
  const invite = useAdminMutation({
    mutationFn: (v: InviteValues) => apiFetch<{ user: UserM; inviteLink: string }>(BASE, { method: "POST", json: v }),
    invalidate: [["users"], ["roles"]],
    successMessage: "User created",
    onSuccess: (res) => setCreated({ name: res.data.user.name, email: res.data.user.email, link: res.data.inviteLink }),
    onError: (err) => setFormError(applyApiError(err, setError, ["email", "name", "roleId"]) ?? errorMessage(err)),
  });

  if (created) {
    return (
      <Modal open={open} onClose={onClose} title="User created">
        <div className="space-y-4">
          <p className="text-sm">
            <strong>{created.name}</strong> ({created.email}) can choose a password with this one-use link. It is valid for 72 hours.
            The same link is emailed to them; copy it if you need to pass it on yourself.
          </p>
          <CopyLink link={created.link} label="Invite link" />
          <p className="text-xs text-muted">Closing this window does not delete the user.</p>
          <div className="flex justify-end"><Button type="button" onClick={onClose}>Done</Button></div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} title="Invite a user">
      <form onSubmit={handleSubmit((v) => { setFormError(null); invite.mutate(v); })} noValidate className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Name" htmlFor="i-name" error={errors.name?.message}><Input id="i-name" autoFocus {...register("name")} /></Field>
        <Field label="Email" htmlFor="i-email" error={errors.email?.message}><Input id="i-email" type="email" {...register("email")} /></Field>
        <Field label="Role" htmlFor="i-role" error={errors.roleId?.message} hint="You can only give roles whose permissions you hold yourself."><RoleSelect id="i-role" roles={roles} control={control as unknown as Control<{ roleId: string }>} /></Field>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={invite.isPending}>{invite.isPending ? "Creating…" : "Create user"}</Button></div>
      </form>
    </Modal>
  );
}

function ChangeRoleModal({ user, roles, onClose }: { user: UserM | null; roles: RoleM[]; onClose: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { handleSubmit, reset, control } = useForm<{ roleId: string }>();
  useEffect(() => { if (user) { setFormError(null); reset({ roleId: user.role.id }); } }, [user, reset]);
  const save = useAdminMutation({
    mutationFn: (v: { roleId: string }) => apiFetch(`${BASE}/${user!.id}`, { method: "PATCH", json: v }),
    invalidate: [["users"], ["roles"]],
    successMessage: "Role changed. It applies on their next request.",
    onSuccess: onClose,
    onError: (err) => setFormError(errorMessage(err)),
  });
  return (
    <Modal open={user !== null} onClose={onClose} title={`Change role for ${user?.name}`}>
      <form onSubmit={handleSubmit((v) => { setFormError(null); save.mutate(v); })} className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Role" htmlFor="cr-role"><RoleSelect id="cr-role" roles={roles} control={control} currentId={user?.role.id} /></Field>
        <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" disabled={save.isPending}>Save</Button></div>
      </form>
    </Modal>
  );
}

/**
 * Confirm, then "send password reset". The API emails the link and also returns it, and this modal shows it to copy.
 */
function ResetPasswordModal({ user, onClose }: { user: UserM | null; onClose: () => void }) {
  const [issued, setIssued] = useState<{ link: string; minutes: number } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  useEffect(() => { if (user) { setIssued(null); setFormError(null); } }, [user]);
  const send = useAdminMutation({
    mutationFn: (id: string) => apiFetch<{ resetLink: string; expiresInMinutes: number }>(`${BASE}/${id}/send-password-reset`, { method: "POST" }),
    successMessage: "Reset link created",
    onSuccess: (res) => setIssued({ link: res.data.resetLink, minutes: res.data.expiresInMinutes }),
    onError: (err) => setFormError(errorMessage(err)),
  });

  if (issued) {
    return (
      <Modal open={user !== null} onClose={onClose} title="Password reset link">
        <div className="space-y-4">
          <p className="text-sm">
            <strong>{user?.name}</strong> ({user?.email}) can choose a new password with this one-use link. It is valid for {issued.minutes} minutes.
            The same link is emailed to them; copy it if you need to pass it on yourself.
          </p>
          <CopyLink link={issued.link} label="Password reset link" />
          <div className="flex justify-end"><Button type="button" onClick={onClose}>Done</Button></div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={user !== null} onClose={onClose} title={`Send ${user?.name} a password reset?`}>
      <div className="space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <p className="text-sm">
          A one-use link to choose a new password is created for {user?.email}. Any older reset or invite link stops working.
          Their current password keeps working until the link is used; using it signs them out everywhere.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="button" disabled={send.isPending} onClick={() => { setFormError(null); if (user) send.mutate(user.id); }}>{send.isPending ? "Creating…" : "Create reset link"}</Button>
        </div>
      </div>
    </Modal>
  );
}
