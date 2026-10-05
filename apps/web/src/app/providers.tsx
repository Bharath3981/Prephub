"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { ApiRequestError } from "@/lib/api/errors";

/** App-wide client providers. Server Components cannot hold React state, so this is a client file. */
export function Providers({ children }: { children: ReactNode }) {
  // Created once per browser tab (useState keeps the same client across re-renders).
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000, // data fetched in the last 15 s is considered fresh
            refetchOnWindowFocus: false,
            // Do not retry client errors (401/403/404/422): asking again changes nothing.
            retry: (count, err) => !(err instanceof ApiRequestError && err.status >= 400 && err.status < 500) && count < 2,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
