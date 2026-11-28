"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CopyLink } from "@/components/ui/copy-link";
import { Field, Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { applyApiError } from "@/lib/forms";
import { forgotSchema, type ForgotValues } from "@/lib/schemas";

export function ForgotForm() {
  // null until sent. `resetLink` is only returned by a local-development API (SHOW_RESET_LINK).
  const [sent, setSent] = useState<{ resetLink?: string } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema), defaultValues: { email: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const res = await apiFetch<{ message: string; resetLink?: string }>("/api/v1/auth/forgot-password", { method: "POST", json: values });
      setSent(res.data);
    } catch (err) {
      setFormError(applyApiError(err, setError, ["email"]));
    }
  });

  if (sent?.resetLink) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Your reset link</h1>
        <p className="text-sm text-muted">Copy it, or open it to choose a new password.</p>
        <CopyLink link={sent.resetLink} label="Password reset link" />
        <a href={sent.resetLink} className="block text-center text-sm text-accent hover:underline">
          Open the reset page
        </a>
        <Link href="/login" className="block text-center text-sm text-accent hover:underline">
          Back to log in
        </Link>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold">Check your email</h1>
        <Alert tone="success">If that address has an account, a reset link is on its way. It works once and expires soon.</Alert>
        <Link href="/login" className="block text-center text-sm text-accent hover:underline">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Forgot your password?</h1>
        <p className="mt-1 text-sm text-muted">Enter your email and we will send you a link to choose a new one.</p>
      </div>
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-accent hover:underline">
          Back to log in
        </Link>
      </p>
    </form>
  );
}
