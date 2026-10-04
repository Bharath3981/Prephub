"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/errors";
import { applyApiError } from "@/lib/forms";
import { resetSchema, type ResetValues } from "@/lib/schemas";

/** Used both for "forgot password" links and for the invitation a new staff member receives. */
export function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema), defaultValues: { password: "", confirm: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await apiFetch("/api/v1/auth/reset-password", { method: "POST", json: { token, password: values.password } });
      router.replace("/login?reset=1");
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "INVALID_RESET_TOKEN") {
        setFormError("This link is invalid or has expired. Please request a new one.");
      } else {
        setFormError(applyApiError(err, setError, ["password"]));
      }
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Choose a password</h1>
        <p className="mt-1 text-sm text-muted">At least 12 characters. A sentence works well.</p>
      </div>
      {formError && (
        <Alert tone="danger">
          {formError}{" "}
          <Link href="/forgot-password" className="font-medium underline">
            Request a new link
          </Link>
        </Alert>
      )}
      <Field label="New password" htmlFor="password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="new-password" autoFocus aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Field label="Repeat the password" htmlFor="confirm" error={errors.confirm?.message}>
        <Input id="confirm" type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} />
      </Field>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Saving…" : "Save password"}
      </Button>
    </form>
  );
}
