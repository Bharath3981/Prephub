import { screen, waitFor } from "@testing-library/react";
import { SESSION_KEY } from "@/lib/auth/auth-context";
import { makeAuthUser } from "@/test/factories";
import { fail, fakeApi, ok, type Routes } from "@/test/fake-api";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import { LoginForm } from "./login-form";

const LOGIN = "POST /api/v1/auth/login";
const providers = (google: boolean) => ({ "GET /api/v1/auth/providers": ok({ google }) });

function view(routes: Routes = {}, props: Partial<Parameters<typeof LoginForm>[0]> = {}) {
  const api = fakeApi({ ...providers(false), ...routes });
  return { api, ...renderWithProviders(<LoginForm next="/admin/tags" {...props} />) };
}
const submit = async (user: ReturnType<typeof view>["user"], email = "asha@example.test", password = "test-only-password") => {
  if (email) await user.type(screen.getByLabelText("Email"), email);
  if (password) await user.type(screen.getByLabelText("Password"), password);
  await user.click(screen.getByRole("button", { name: "Log in" }));
};

describe("LoginForm", () => {
  it("logs in, remembers the user and goes to the requested page", async () => {
    const me = makeAuthUser();
    const { api, user, queryClient } = view({ [LOGIN]: ok({ user: me }) });
    await submit(user);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/admin/tags"));
    expect(api.callsTo(LOGIN)[0]?.body).toEqual({ email: "asha@example.test", password: "test-only-password" });
    expect(queryClient.getQueryData(SESSION_KEY)).toEqual(me);
  });

  it("checks both fields first", async () => {
    const { api, user } = view();
    await submit(user, "", "");

    expect(await screen.findByText("Enter your email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(api.callsTo(LOGIN)).toHaveLength(0);
  });

  it.each([
    [fail(401, "UNAUTHORIZED", "secret detail"), "Invalid email or password."],
    [fail(429, "TOO_MANY", "secret detail"), "Too many failed attempts. Please wait a few minutes and try again."],
    [fail(500, "INTERNAL", "Something broke"), "Something broke"],
  ])("explains a refusal", async (reply, message) => {
    const { api, user } = view({ [LOGIN]: reply });
    await submit(user);

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(router.replace).not.toHaveBeenCalled();
    expect(api.callsTo("POST /api/v1/auth/refresh")).toHaveLength(0);
  });

  it("shows a notice or an error passed in by the page", () => {
    view({}, { notice: "Your password was saved.", error: "Google login was cancelled." });
    expect(screen.getByRole("status")).toHaveTextContent("Your password was saved.");
    expect(screen.getByRole("alert")).toHaveTextContent("Google login was cancelled.");
  });

  it("links to the forgot password page", () => {
    view();
    expect(screen.getByRole("link", { name: "Forgot your password?" })).toHaveAttribute("href", "/forgot-password");
  });

  it("offers Google login, keeping the requested page, when the API has it set up", async () => {
    view(providers(true));
    expect(await screen.findByRole("link", { name: "Continue with Google" })).toHaveAttribute(
      "href",
      "/api/v1/auth/google?next=%2Fadmin%2Ftags",
    );
  });

  it("hides Google login when it is not set up", async () => {
    const { api } = view();
    await waitFor(() => expect(api.callsTo("GET /api/v1/auth/providers")).toHaveLength(1));
    expect(screen.queryByRole("link", { name: "Continue with Google" })).not.toBeInTheDocument();
  });
});
