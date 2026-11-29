"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { GoogleButton } from "@/components/auth/google-button";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api/client";
import { ApiRequestError } from "@/lib/api/errors";
import type { AuthUser } from "@/lib/api/types";
import { SESSION_KEY } from "@/lib/auth/auth-context";
import { applyApiError } from "@/lib/forms";
import { loginSchema, type LoginValues } from "@/lib/schemas";

export function LoginForm({ next, notice, error }: { next: string; notice?: string; error?: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(error ?? null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { data } = await apiFetch<{ user: AuthUser }>("/api/v1/auth/login", { method: "POST", json: values });
      queryClient.setQueryData(SESSION_KEY, data.user); // the admin shell finds the user already cached
      router.replace(next);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) setFormError("Invalid email or password.");
      else if (err instanceof ApiRequestError && err.status === 429) setFormError("Too many failed attempts. Please wait a few minutes and try again.");
      else setFormError(applyApiError(err, setError, ["email", "password"]));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Log in</h1>
        <p className="mt-1 text-sm text-muted">Sign in to your PrepHub account.</p>
      </div>
      {notice && <Alert tone="success">{notice}</Alert>}
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Field label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="username" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
      </Field>
      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Signing in…" : "Log in"}
      </Button>
      <GoogleButton next={next} />
      <p className="text-center text-sm">
        <Link href="/forgot-password" className="text-accent hover:underline">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}
