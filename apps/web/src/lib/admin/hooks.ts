"use client";

import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { revalidatePublicSite } from "@/app/actions";
import { useToast } from "@/components/ui/toast";
import { ApiRequestError } from "@/lib/api/errors";

/** A readable message for any error, for a toast. */
export const errorMessage = (err: unknown): string =>
  err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.";

interface MutationOptions<TVars, TResult> {
  mutationFn: (vars: TVars) => Promise<TResult>;
  /** Cached lists to refetch after success (matched by key prefix). */
  invalidate?: QueryKey[];
  /** Also purge the cached public pages (content changed). */
  revalidatePublic?: boolean;
  successMessage?: string | ((result: TResult) => string);
  onSuccess?: (result: TResult, vars: TVars) => void;
  /** Handle the error yourself (for example to show it in a form); otherwise a toast is shown. */
  onError?: (err: unknown) => void;
}

/**
 * One place for what every admin action does: run the request, refresh the affected lists, purge the
 * public site if needed, and tell the user what happened.
 */
export function useAdminMutation<TVars = void, TResult = unknown>(options: MutationOptions<TVars, TResult>) {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: options.mutationFn,
    onSuccess: async (result, vars) => {
      await Promise.all((options.invalidate ?? []).map((key) => queryClient.invalidateQueries({ queryKey: key })));
      if (options.revalidatePublic) await revalidatePublicSite().catch(() => undefined); // never fail the action itself
      const message = typeof options.successMessage === "function" ? options.successMessage(result) : options.successMessage;
      if (message) toast.success(message);
      options.onSuccess?.(result, vars);
    },
    onError: (err) => (options.onError ? options.onError(err) : toast.error(errorMessage(err))),
  });
}
