"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth/auth-context";

/** Wrap a page: shows a clear "not allowed" message when the user lacks the permission. */
export function RequirePermission({ permission, anyOf, children }: { permission?: string; anyOf?: string[]; children: ReactNode }) {
  const { can } = useAuth();
  const allowed = anyOf ? anyOf.some(can) : permission ? can(permission) : true;
  if (allowed) return <>{children}</>;
  return (
    <div className="rounded-xl border border-border bg-surface p-8 text-center">
      <h1 className="text-lg font-semibold">You do not have access to this page</h1>
      <p className="mt-1 text-sm text-muted">Ask an administrator if you think you should.</p>
    </div>
  );
}
