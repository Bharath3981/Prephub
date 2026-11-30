import { screen, waitFor, within } from "@testing-library/react";
import type { UserM } from "@/lib/admin/types";
import { columnText, findDialog } from "@/test/dom";
import { makeRole, makeUser } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { UsersPage } from "./users-page";

const BASE = "/api/v1/management/users";
const ROLES = "GET /api/v1/management/roles";
const MANAGE = ["user.manage", "user.view", "admin.access", "entry.view"];

const editor = makeRole({ id: "role-editor", name: "EDITOR", permissions: ["admin.access", "entry.view"] });
const viewer = makeRole({ id: "role-viewer", name: "VIEWER", permissions: ["admin.access"] });
const admin = makeRole({ id: "role-admin", name: "ADMIN", permissions: ["admin.access", "role.manage"] });

const me = makeUser({ id: "user-1", name: "Me Myself", activeSessions: 1, lastLoginAt: "2026-03-05T12:00:00Z" });
const asha = makeUser({ id: "u2", name: "Asha", email: "asha@example.test", activeSessions: 2 });
const ben = makeUser({ id: "u3", name: "Ben", status: "DISABLED", role: { id: "role-viewer", name: "VIEWER" } });

const list = (users: UserM[] = [me, asha, ben], totalPages = 1, page = 1) =>
  ok({ users }, { page, limit: 20, total: users.length, totalPages });
const view = (routes: Routes = {}, permissions = MANAGE) =>
  renderWithApp(<UsersPage />, {
    permissions,
    routes: { [`GET ${BASE}`]: list(), [ROLES]: ok({ roles: [editor, viewer, admin] }), ...routes },
  });
const loaded = () => screen.findByText("asha@example.test");
const button = (name: string) => screen.getByRole("button", { name });
const pickRole = async (user: ReturnType<typeof view>["user"], dialog: Awaited<ReturnType<typeof findDialog>>, role: string) => {
  await user.click(dialog.getByRole("combobox", { name: "Role" }));
  await user.click(await screen.findByRole("option", { name: role }));
};

describe("UsersPage: reading", () => {
  it("refuses a user without user.view or user.manage", async () => {
    const { api } = view({}, ["role.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(0);
  });

  it("lists users with role, status, sessions and last login", async () => {
    view();
    await loaded();

    expect(columnText(0)[0]).toContain("Me MyselfYou");
    expect(columnText(1)).toEqual(["EDITOR", "EDITOR", "VIEWER"]);
    expect(columnText(2)).toEqual(["Active", "Active", "Disabled"]);
    expect(columnText(3)).toEqual(["1", "2", "0"]);
    expect(columnText(4)[0]).toMatch(/5 Mar 2026/);
    expect(columnText(4)[1]).toBe("Never");
  });

  it("is read only with user.view alone, and does not load roles", async () => {
    const { api } = view({}, ["user.view"]);
    await loaded();

    expect(screen.queryByRole("button", { name: "Invite user" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^(Change role|Disable|Enable|Send|Log) / })).not.toBeInTheDocument();
    expect(api.callsTo(ROLES)).toHaveLength(0);
  });

  it("explains an empty result and a loading error", async () => {
    view({ [`GET ${BASE}`]: list([]) });
    expect(await screen.findByText("No users match")).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [`GET ${BASE}`]: fail(500, "INTERNAL", "Users are unavailable") });
    expect(await screen.findByText("Users are unavailable")).toBeInTheDocument();
  });

  it("searches after typing stops and filters by status", async () => {
    const { api, user } = view();
    await loaded();

    await user.type(screen.getByRole("textbox", { name: "Search users" }), "asha");
    await waitFor(() => expect(api.callsTo(`GET ${BASE}`).at(-1)?.query.get("search")).toBe("asha"));

    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "Disabled" }));
    await waitFor(() => expect(api.callsTo(`GET ${BASE}`).at(-1)?.query.get("status")).toBe("DISABLED"));
  });

  it("moves between pages", async () => {
    const { user } = view({ [`GET ${BASE}`]: (c) => list(undefined, 2, Number(c.query.get("page"))) });
    await loaded();
    await user.click(button("Next →"));
    await screen.findByText(/Page 2 of 2/);
    await user.click(button("← Previous"));
    expect(await screen.findByText(/Page 1 of 2/)).toBeInTheDocument();
  });

  it("sorts by sessions", async () => {
    const { user } = view();
    await loaded();
    await user.click(button("Sessions"));
    expect(columnText(3)).toEqual(["0", "1", "2"]);
  });
});

describe("UsersPage: what cannot be done", () => {
  it("does not let anyone change, disable or reset themself", async () => {
    view();
    await loaded();
    for (const name of ["Change role of Me Myself", "Disable Me Myself", "Send Me Myself a password reset link"]) {
      expect(button(name)).toBeDisabled();
    }
  });

  it("needs an enabled account for a reset, and a session to log someone out", async () => {
    view();
    await loaded();
    expect(button("Send Ben a password reset link")).toBeDisabled();
    expect(button("Log Ben out everywhere")).toBeDisabled();
    expect(button("Log Asha out everywhere")).toBeEnabled();
  });
});

describe("UsersPage: account actions", () => {
  it.each([
    ["Disable Asha", "Disable Asha?", "Disable account", `POST ${BASE}/u2/disable`],
    ["Log Asha out everywhere", "Log Asha out everywhere?", "Log out everywhere", `POST ${BASE}/u2/revoke-sessions`],
  ])("%s needs confirmation", async (open, title, confirm, route) => {
    const { api, user } = view({ [route]: ok({}) });
    await loaded();

    await user.click(button(open));
    await user.click((await findDialog(title)).getByRole("button", { name: "Cancel" }));
    expect(api.callsTo(route)).toHaveLength(0);

    await user.click(button(open));
    await user.click((await findDialog(title)).getByRole("button", { name: confirm }));

    expect(await screen.findByText("Done")).toBeInTheDocument();
    expect(api.callsTo(route)).toHaveLength(1);
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);
  });

  it("enables a disabled account at once", async () => {
    const { api, user } = view({ [`POST ${BASE}/u3/enable`]: ok({}) });
    await loaded();
    await user.click(button("Enable Ben"));
    expect(await screen.findByText("Done")).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}/u3/enable`)).toHaveLength(1);
  });

  it("shows why the API refused", async () => {
    const { user } = view({ [`POST ${BASE}/u2/disable`]: fail(409, "CONFLICT", "That is the last user manager") });
    await loaded();
    await user.click(button("Disable Asha"));
    await user.click((await findDialog("Disable Asha?")).getByRole("button", { name: "Disable account" }));
    expect(await screen.findByText("That is the last user manager")).toBeInTheDocument();
  });
});

describe("UsersPage: invite", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(button("Invite user"));
    return { ...app, dialog: await findDialog("Invite a user") };
  };
  const link = "http://localhost:3000/reset-password?token=invite";
  const invited = ok({ user: makeUser({ name: "Chen", email: "chen@example.test" }), inviteLink: link }, undefined, 201);

  it("creates the user and shows the one-use link to copy", async () => {
    const { api, user, dialog } = await open({ [`POST ${BASE}`]: invited });
    await user.type(dialog.getByLabelText("Name"), "Chen");
    await user.type(dialog.getByLabelText("Email"), "chen@example.test");
    await pickRole(user, dialog, "VIEWER");
    await user.click(dialog.getByRole("button", { name: "Create user" }));

    const done = await findDialog("User created");
    expect(done.getByRole("textbox", { name: "Invite link" })).toHaveValue(link);
    expect(api.callsTo(`POST ${BASE}`)[0]?.body).toEqual({ name: "Chen", email: "chen@example.test", roleId: "role-viewer" });
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);

    await user.click(done.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("textbox", { name: "Invite link" })).not.toBeInTheDocument();
    await user.click(button("Invite user")); // the link is not shown a second time
    expect((await findDialog("Invite a user")).getByLabelText("Name")).toHaveValue("");
  });

  it("checks the form first", async () => {
    const { api, user, dialog } = await open();
    await user.type(dialog.getByLabelText("Email"), "not-an-email");
    await user.click(dialog.getByRole("button", { name: "Create user" }));

    expect(await dialog.findByText("Enter a valid email")).toBeInTheDocument();
    expect(dialog.getByText("Enter a name")).toBeInTheDocument();
    expect(dialog.getByText("Choose a role")).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}`)).toHaveLength(0);
  });

  it("does not offer a role with permissions you do not hold", async () => {
    const { user, dialog } = await open();
    await user.click(dialog.getByRole("combobox", { name: "Role" }));

    expect(await screen.findByRole("option", { name: "ADMIN (has permissions you lack)" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "EDITOR" })).not.toHaveAttribute("aria-disabled", "true");
  });

  it("shows that the email is already used", async () => {
    const { user, dialog } = await open({
      [`POST ${BASE}`]: fail(422, "VALIDATION", "Validation failed", [{ path: "body.email", message: "already in use" }]),
    });
    await user.type(dialog.getByLabelText("Name"), "Asha");
    await user.type(dialog.getByLabelText("Email"), "asha@example.test");
    await pickRole(user, dialog, "VIEWER");
    await user.click(dialog.getByRole("button", { name: "Create user" }));

    expect(await dialog.findByText("already in use")).toBeInTheDocument();
  });
});

describe("UsersPage: change role", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(button("Change role of Asha"));
    return { ...app, dialog: await findDialog("Change role for Asha") };
  };

  it("starts with the current role and saves the new one", async () => {
    const { api, user, dialog } = await open({ [`PATCH ${BASE}/u2`]: ok({}) });
    await waitFor(() => expect(dialog.getByRole("combobox", { name: "Role" })).toHaveTextContent("EDITOR"));

    await pickRole(user, dialog, "VIEWER");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Role changed. It applies on their next request.")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}/u2`)[0]?.body).toEqual({ roleId: "role-viewer" });
  });

  it("shows why the API refused", async () => {
    const { user, dialog } = await open({ [`PATCH ${BASE}/u2`]: fail(403, "FORBIDDEN", "You cannot manage this user") });
    await user.click(dialog.getByRole("button", { name: "Save" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("You cannot manage this user");
  });
});

describe("UsersPage: password reset", () => {
  const route = `POST ${BASE}/u2/send-password-reset`;
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(button("Send Asha a password reset link"));
    return { ...app, dialog: await findDialog("Send Asha a password reset?") };
  };

  it("creates a link only after confirmation and shows it", async () => {
    const resetLink = "http://localhost:3000/reset-password?token=r";
    const { api, user, dialog } = await open({ [route]: ok({ resetLink, expiresInMinutes: 30 }) });
    expect(api.callsTo(route)).toHaveLength(0);

    await user.click(dialog.getByRole("button", { name: "Create reset link" }));

    const done = await findDialog("Password reset link");
    expect(done.getByRole("textbox", { name: "Password reset link" })).toHaveValue(resetLink);
    expect(within(document.body).getByText(/valid for 30 minutes/)).toBeInTheDocument();
    await user.click(done.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("textbox", { name: "Password reset link" })).not.toBeInTheDocument();
  });

  it("shows why no link could be made", async () => {
    const { user, dialog } = await open({ [route]: fail(409, "USER_DISABLED", "Enable the account first") });
    await user.click(dialog.getByRole("button", { name: "Create reset link" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("Enable the account first");
  });
});
