import { screen } from "@testing-library/react";
import { fail, fakeApi, ok, type Routes } from "@/test/fake-api";
import { renderWithProviders } from "@/test/render";
import { ForgotForm } from "./forgot-form";

const FORGOT = "POST /api/v1/auth/forgot-password";

function view(routes: Routes = {}) {
  const api = fakeApi(routes);
  return { api, ...renderWithProviders(<ForgotForm />) };
}
const submit = async (user: ReturnType<typeof view>["user"], email = "asha@example.test") => {
  if (email) await user.type(screen.getByLabelText("Email"), email);
  await user.click(screen.getByRole("button", { name: "Send reset link" }));
};

describe("ForgotForm", () => {
  it("gives the same answer whether or not the account exists", async () => {
    const { api, user } = view({ [FORGOT]: ok({ message: "sent" }) });
    await submit(user);

    expect(await screen.findByRole("heading", { name: "Check your email" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("If that address has an account");
    expect(api.callsTo(FORGOT)[0]?.body).toEqual({ email: "asha@example.test" });
  });

  it("shows the link with a copy button when a development API returns it", async () => {
    const resetLink = "http://localhost:3000/reset-password?token=abc";
    const { user } = view({ [FORGOT]: ok({ message: "sent", resetLink }) });
    await submit(user);

    expect(await screen.findByRole("textbox", { name: "Password reset link" })).toHaveValue(resetLink);
    expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the reset page" })).toHaveAttribute("href", resetLink);
  });

  it.each([["", "Enter your email"], ["nope", "Enter a valid email"]])("refuses the email %j", async (email, message) => {
    const { api, user } = view();
    await submit(user, email);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(FORGOT)).toHaveLength(0);
  });

  it("shows why the request failed", async () => {
    const { user } = view({ [FORGOT]: fail(429, "RATE_LIMITED", "Please wait before trying again") });
    await submit(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Please wait before trying again");
  });
});
