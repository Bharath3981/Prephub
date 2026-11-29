import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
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
}

/**
 * Renders a component the way the admin console runs it: React Query, toasts and a signed-in user.
 * The first screen update is asynchronous, so look for elements with `await screen.findBy...`.
 */
export function renderWithApp(ui: ReactElement, { permissions = [], routes = {} }: Options = {}) {
  const me = makeAuthUser({ permissions });
  const api = fakeApi({ "GET /api/v1/auth/me": ok({ user: me }), ...routes });
  // A new client for every test (no shared cache), and no retries so an error shows at once.
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });

  const view = render(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <AuthProvider>
            <WhenSignedIn>{children}</WhenSignedIn>
          </AuthProvider>
        </ToastProvider>
      </QueryClientProvider>
    ),
  });

  // `user` clicks and types like a person does.
  return { ...view, api, me, queryClient, user: userEvent.setup() };
}
