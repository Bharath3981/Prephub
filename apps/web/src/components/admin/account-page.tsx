"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorBlock } from "@/components/admin/bits";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, PageHeader, Spinner } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/errors";
import type { SessionInfo } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { changePasswordSchema, type ChangePasswordValues } from "@/lib/schemas";
import { formatDateTime } from "@/lib/utils";
import { IconButton } from "@/components/ui/icon-button";
import { LogOutIcon } from "@/components/ui/icons";

export function AccountPage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader title="My account" />
      <Card className="p-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">Name</dt><dd className="font-medium">{user.name}</dd></div>
          <div><dt className="text-muted">Email</dt><dd className="font-medium">{user.email}</dd></div>
          <div><dt className="text-muted">Role</dt><dd><Badge tone="accent">{user.role}</Badge></dd></div>
        </dl>
      </Card>
      <SessionsCard />
      <ChangePasswordCard />
    </div>
  );
}

/** Every device you are signed in on, with a button to end any of them. */
function SessionsCard() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["sessions"],
    queryFn: async () => (await apiFetch<{ sessions: SessionInfo[] }>("/api/v1/auth/sessions")).data.sessions,
  });
  const revoke = useMutation({
    mutationFn: (id: string) => apiFetch(`/api/v1/auth/sessions/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Session ended");
      return queryClient.invalidateQueries({ queryKey: ["sessions"] }); // refetch the list
    },
    onError: () => toast.error("Could not end that session"),
  });

  return (
    <Card className="p-5">
      <h2 className="font-semibold">Where you are signed in</h2>
      <p className="mt-1 text-sm text-muted">If you do not recognise a device, end its session and change your password.</p>
      {isLoading ? (
        <div className="py-6 text-center"><Spinner /></div>
      ) : !data ? (
        <div className="mt-4"><ErrorBlock error={error} retry={refetch} /></div>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {data.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {s.userAgent?.slice(0, 60) ?? "Unknown device"} {s.current && <Badge tone="success" className="ml-1">This device</Badge>}
                </p>
                <p className="text-muted">{s.ipAddress ?? "unknown address"} · signed in {formatDateTime(s.createdAt)} · last used {formatDateTime(s.lastUsedAt)}</p>
              </div>
              {!s.current && (
                <IconButton label="End this session" icon={<LogOutIcon />} tone="danger" disabled={revoke.isPending} onClick={() => revoke.mutate(s.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ChangePasswordCard() {
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", newPassword: "", confirm: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await apiFetch("/api/v1/auth/change-password", { method: "POST", json: { currentPassword: values.currentPassword, newPassword: values.newPassword } });
      toast.success("Password changed. Your other sessions were ended.");
      reset();
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "INVALID_CURRENT_PASSWORD") setError("currentPassword", { message: "That is not your current password" });
      else setFormError(applyApiError(err, setError, ["newPassword", "currentPassword"]));
    }
  });

  return (
    <Card className="p-5">
      <h2 className="font-semibold">Change password</h2>
      <p className="mt-1 text-sm text-muted">Changing it signs you out everywhere else.</p>
      <form onSubmit={onSubmit} noValidate className="mt-4 max-w-sm space-y-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        <Field label="Current password" htmlFor="currentPassword" error={errors.currentPassword?.message}>
          <Input id="currentPassword" type="password" autoComplete="current-password" aria-invalid={!!errors.currentPassword} {...register("currentPassword")} />
        </Field>
        <Field label="New password" htmlFor="newPassword" error={errors.newPassword?.message} hint="At least 12 characters">
          <Input id="newPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.newPassword} {...register("newPassword")} />
        </Field>
        <Field label="Repeat the new password" htmlFor="confirm" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
        </Field>
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Change password"}</Button>
      </form>
    </Card>
  );
}
