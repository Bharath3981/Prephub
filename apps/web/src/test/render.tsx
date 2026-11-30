import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import type { AuthUser } from "@/lib/api/types";
import { AuthProvider, useAuth } from "@/lib/auth/auth-context";
import { makeAuthUser } from "./factories";
import { fakeApi, ok, type Routes } from "./fake-api";

/** Like the admin shell: a page is shown only once we know who is signed in. */
function WhenSignedIn({ children }: { children: ReactNode }) {
  const { isLoading } = useAuth();
  return isLoading ? null : <>{children}</>;
}

interface Options {
  /** What the signed-in user may do. */
  permissions?: string[];
  /** Replies for the requests the component makes. */
  routes?: Routes;
  /** Other details of the signed-in user, such as their id. */
  me?: Partial<AuthUser>;
}

/** A new client for every test (no shared cache), and no retries so an error shows at once. */
export const testQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });

/** React Query and toasts, as `app/providers.tsx` sets them up. For hooks and components that need no user. */
export function appProviders(queryClient: QueryClient = testQueryClient()) {
  return function Providers({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    );
  };
}

export function renderWithProviders(ui: ReactElement) {
  const queryClient = testQueryClient();
  const view = render(ui, { wrapper: appProviders(queryClient) });
  // `user` clicks and types like a person does.
  return { ...view, queryClient, user: userEvent.setup() };
}

/**
 * Renders a component the way the admin console runs it: React Query, toasts and a signed-in user.
 * The first screen update is asynchronous, so look for elements with `await screen.findBy...`.
 */
export function renderWithApp(ui: ReactElement, { permissions = [], routes = {}, me: overrides }: Options = {}) {
  const me = makeAuthUser({ permissions, ...overrides });
  const api = fakeApi({ "GET /api/v1/auth/me": ok({ user: me }), ...routes });
  const view = renderWithProviders(
    <AuthProvider>
      <WhenSignedIn>{ui}</WhenSignedIn>
    </AuthProvider>,
  );
  return { ...view, api, me };
}
