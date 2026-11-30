import { screen, waitFor } from "@testing-library/react";
import type { SessionInfo } from "@/lib/api/types";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { AccountPage } from "./account-page";

const SESSIONS = "GET /api/v1/auth/sessions";
const CHANGE = "POST /api/v1/auth/change-password";
const password = "a long new sentence";

const session = (id: string, overrides: Partial<SessionInfo> = {}): SessionInfo => ({
  id, userAgent: `Browser ${id}`, ipAddress: "10.0.0.1", createdAt: "2026-03-05T12:00:00Z",
  lastUsedAt: "2026-03-05T12:00:00Z", expiresAt: "2026-03-12T12:00:00Z", current: false, ...overrides,
});
const sessions = ok({ sessions: [session("s1", { current: true }), session("s2", { userAgent: null, ipAddress: null })] });

const view = (routes: Routes = {}) =>
  renderWithApp(<AccountPage />, { permissions: [], me: { name: "Asha", role: "EDITOR" }, routes: { [SESSIONS]: sessions, ...routes } });
const loaded = () => screen.findByText("Browser s1");

describe("AccountPage: sessions", () => {
  it("shows who you are and where you are signed in", async () => {
    view();
    await loaded();

    expect(screen.getByText("Asha")).toBeInTheDocument();
    expect(screen.getByText("staff@example.test")).toBeInTheDocument();
    expect(screen.getByText("This device")).toBeInTheDocument();
    expect(screen.getByText("Unknown device")).toBeInTheDocument();
    expect(screen.getByText(/unknown address/)).toBeInTheDocument();
  });

  it("can end every session except this one", async () => {
    const { api, user } = view({ "DELETE /api/v1/auth/sessions/s2": ok({}) });
    await loaded();
    expect(screen.getAllByRole("button", { name: "End this session" })).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "End this session" }));

    expect(await screen.findByText("Session ended")).toBeInTheDocument();
    expect(api.callsTo("DELETE /api/v1/auth/sessions/s2")).toHaveLength(1);
    expect(api.callsTo(SESSIONS)).toHaveLength(2);
  });

  it("says when a session could not be ended", async () => {
    const { user } = view({ "DELETE /api/v1/auth/sessions/s2": fail(500, "INTERNAL", "x") });
    await loaded();
    await user.click(screen.getByRole("button", { name: "End this session" }));
    expect(await screen.findByText("Could not end that session")).toBeInTheDocument();
  });

  it("says when the sessions cannot be loaded, and can try again", async () => {
    let attempts = 0;
    const { user } = view({ [SESSIONS]: () => (++attempts === 1 ? fail(500, "INTERNAL", "Sessions are unavailable") : sessions) });
    expect(await screen.findByText("Sessions are unavailable")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await loaded()).toBeInTheDocument();
    expect(screen.queryByText("Sessions are unavailable")).not.toBeInTheDocument();
  });
});

describe("AccountPage: change password", () => {
  const fill = async (user: ReturnType<typeof view>["user"], current: string, next: string, again = next) => {
    if (current) await user.type(screen.getByLabelText("Current password"), current);
    if (next) await user.type(screen.getByLabelText("New password"), next);
    if (again) await user.type(screen.getByLabelText("Repeat the new password"), again);
    await user.click(screen.getByRole("button", { name: "Change password" }));
  };

  it("sends the passwords, confirms and empties the form", async () => {
    const { api, user } = view({ [CHANGE]: ok({}) });
    await loaded();
    await fill(user, "old password here", password);

    expect(await screen.findByText("Password changed. Your other sessions were ended.")).toBeInTheDocument();
    expect(api.callsTo(CHANGE)[0]?.body).toEqual({ currentPassword: "old password here", newPassword: password });
    await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveValue(""));
  });

  it.each([
    ["no current password", "", password, password, "Enter your current password"],
    ["a short password", "old", "short", "short", "Use at least 12 characters"],
    ["a password that is too long", "old", "x".repeat(73), "x".repeat(73), "Use at most 72 characters"],
    ["two different passwords", "old", password, `${password}!`, "The passwords do not match"],
  ])("refuses %s", async (_name, current, next, again, message) => {
    const { api, user } = view();
    await loaded();
    await fill(user, current, next, again);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(CHANGE)).toHaveLength(0);
  });

  it("marks a wrong current password", async () => {
    const { user } = view({ [CHANGE]: fail(400, "INVALID_CURRENT_PASSWORD", "Current password is incorrect") });
    await loaded();
    await fill(user, "wrong password", password);
    expect(await screen.findByText("That is not your current password")).toBeInTheDocument();
  });

  it.each([
    ["a field error", fail(422, "VALIDATION", "Validation failed", [{ path: "body.newPassword", message: "must differ from the current one" }]), "must differ from the current one"],
    ["another error", fail(429, "RATE_LIMITED", "Too many attempts"), "Too many attempts"],
  ])("shows %s from the API", async (_name, reply, message) => {
    const { user } = view({ [CHANGE]: reply });
    await loaded();
    await fill(user, "old password here", password);
    expect(await screen.findByText(message)).toBeInTheDocument();
  });
});
