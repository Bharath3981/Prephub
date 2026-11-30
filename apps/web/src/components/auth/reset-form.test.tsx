import { screen, waitFor } from "@testing-library/react";
import { fail, fakeApi, ok, type Routes } from "@/test/fake-api";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import { ResetForm } from "./reset-form";

const RESET = "POST /api/v1/auth/reset-password";
const password = "a long new sentence";

function view(routes: Routes = {}) {
  const api = fakeApi(routes);
  return { api, ...renderWithProviders(<ResetForm token="one-use-token" />) };
}
const submit = async (user: ReturnType<typeof view>["user"], first = password, second = first) => {
  await user.type(screen.getByLabelText("New password"), first);
  await user.type(screen.getByLabelText("Repeat the password"), second);
  await user.click(screen.getByRole("button", { name: "Save password" }));
};

describe("ResetForm", () => {
  it("saves the password with the token and goes to the login page", async () => {
    const { api, user } = view({ [RESET]: ok({}) });
    await submit(user);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login?reset=1"));
    expect(api.callsTo(RESET)[0]?.body).toEqual({ token: "one-use-token", password });
  });

  it.each([
    ["short", "short", "Use at least 12 characters"],
    [password, "something else", "The passwords do not match"],
  ])("refuses %j and %j", async (first, second, message) => {
    const { api, user } = view();
    await submit(user, first, second);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(RESET)).toHaveLength(0);
  });

  it("offers a new link when this one no longer works", async () => {
    const { user } = view({ [RESET]: fail(400, "INVALID_RESET_TOKEN", "x") });
    await submit(user);

    expect(await screen.findByRole("alert")).toHaveTextContent("This link is invalid or has expired.");
    expect(screen.getByRole("link", { name: "Request a new link" })).toHaveAttribute("href", "/forgot-password");
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("shows other errors", async () => {
    const { user } = view({ [RESET]: fail(500, "INTERNAL", "Something broke") });
    await submit(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Something broke");
  });
});
