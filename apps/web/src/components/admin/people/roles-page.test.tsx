import { screen, waitFor } from "@testing-library/react";
import type { RoleM } from "@/lib/admin/types";
import { findDialog } from "@/test/dom";
import { makeRole } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { RolesPage } from "./roles-page";

const ROLES = "/api/v1/management/roles";
const MANAGE = ["role.view", "role.manage", "admin.access", "entry.view"];

const editor = makeRole({ id: "r1", name: "EDITOR", isSystem: true, description: "Edits content", permissions: ["admin.access"], userCount: 1 });
const reviewer = makeRole({ id: "r2", name: "REVIEWER", permissions: ["admin.access", "entry.view"], userCount: 2 });
const permissions = [
  { key: "admin.access", description: "Open the admin console" },
  { key: "entry.view", description: "View entries" },
  { key: "user.manage", description: "Manage users" },
];

const list = (roles: RoleM[] = [editor, reviewer]) => ok({ roles });
const view = (routes: Routes = {}, mine = MANAGE) =>
  renderWithApp(<RolesPage />, {
    permissions: mine,
    routes: { [`GET ${ROLES}`]: list(), "GET /api/v1/management/permissions": ok({ permissions }), ...routes },
  });
const loaded = () => screen.findByRole("heading", { name: /REVIEWER/ });
const box = (dialog: Awaited<ReturnType<typeof findDialog>>, key: string) => dialog.findByRole("checkbox", { name: new RegExp(key.replace(".", "\\.")) });

describe("RolesPage: reading", () => {
  it("refuses a user without role.view or user.manage", async () => {
    const { api } = view({}, ["user.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${ROLES}`)).toHaveLength(0);
  });

  it.each(["role.view", "user.manage"])("is read only with %s", async (permission) => {
    view({}, [permission]);
    await loaded();
    expect(screen.queryByRole("button", { name: /New role|Edit role|Delete role/ })).not.toBeInTheDocument();
  });

  it("shows each role with its permissions and user count", async () => {
    view();
    await loaded();

    expect(screen.getByRole("heading", { name: "EDITOR Built-in" })).toBeInTheDocument();
    expect(screen.getByText("Edits content · 1 user")).toBeInTheDocument();
    expect(screen.getByText("No description · 2 users")).toBeInTheDocument();
    expect(screen.getByText("entry.view")).toBeInTheDocument();
  });

  it("never offers to delete a built-in role", async () => {
    view();
    await loaded();
    expect(screen.queryByRole("button", { name: "Delete role EDITOR" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete role REVIEWER" })).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [`GET ${ROLES}`]: fail(500, "INTERNAL", "Roles are unavailable") });
    expect(await screen.findByText("Roles are unavailable")).toBeInTheDocument();
  });
});

describe("RolesPage: create", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "New role" }));
    return { ...app, dialog: await findDialog("New role") };
  };

  it("creates a role with an upper-case name, starting from admin.access", async () => {
    const { api, user, dialog } = await open({ [`POST ${ROLES}`]: ok({}, undefined, 201) });
    expect(await box(dialog, "admin.access")).toBeChecked();

    await user.type(dialog.getByLabelText("Name"), "writer");
    await user.click(await box(dialog, "entry.view"));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Role created")).toBeInTheDocument();
    expect(api.callsTo(`POST ${ROLES}`)[0]?.body).toEqual({ name: "WRITER", description: null, permissionKeys: ["admin.access", "entry.view"] });
    expect(api.callsTo(`GET ${ROLES}`)).toHaveLength(2);
  });

  it("does not let you give a permission you do not hold", async () => {
    const { dialog } = await open();
    expect(await box(dialog, "user.manage")).toBeDisabled();
    expect(await box(dialog, "entry.view")).toBeEnabled();
  });

  it.each(["ab", "1ROLE", "HAS SPACE"])("refuses the name %j", async (name) => {
    const { api, user, dialog } = await open();
    await user.type(dialog.getByLabelText("Name"), name);
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText(/3-30 characters/)).toBeInTheDocument();
    expect(api.callsTo(`POST ${ROLES}`)).toHaveLength(0);
  });

  it("needs at least one permission", async () => {
    const { api, user, dialog } = await open();
    await user.type(dialog.getByLabelText("Name"), "EMPTY");
    await user.click(await box(dialog, "admin.access"));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText("Choose at least one permission")).toBeInTheDocument();
    expect(api.callsTo(`POST ${ROLES}`)).toHaveLength(0);
  });

  it("shows that the name is taken", async () => {
    const { user, dialog } = await open({ [`POST ${ROLES}`]: fail(409, "CONFLICT", "A role with this name exists") });
    await box(dialog, "admin.access");
    await user.type(dialog.getByLabelText("Name"), "EDITOR");
    await user.click(dialog.getByRole("button", { name: "Save" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("A role with this name exists");
  });
});

describe("RolesPage: edit", () => {
  const open = async (name: string, routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: `Edit role ${name}` }));
    return { ...app, dialog: await findDialog(`Edit ${name}`) };
  };

  it("keeps the name and saves description and permissions", async () => {
    const { api, user, dialog } = await open("REVIEWER", { [`PATCH ${ROLES}/r2`]: ok({}) });
    expect(dialog.queryByLabelText("Name")).not.toBeInTheDocument();

    await user.type(dialog.getByLabelText("Description"), "Reads drafts");
    await user.click(await box(dialog, "entry.view"));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Role saved")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${ROLES}/r2`)[0]?.body).toEqual({ description: "Reads drafts", permissionKeys: ["admin.access"] });
  });

  it("locks the permissions a built-in role already has", async () => {
    const { dialog } = await open("EDITOR");

    expect(await box(dialog, "admin.access")).toBeDisabled();
    expect(await box(dialog, "admin.access")).toBeChecked();
    expect(await box(dialog, "entry.view")).toBeEnabled(); // adding is allowed
    expect(dialog.getByText("Built-in role: permissions can be added but never removed.")).toBeInTheDocument();
  });

  it("shows why the API refused", async () => {
    const { user, dialog } = await open("REVIEWER", { [`PATCH ${ROLES}/r2`]: fail(403, "FORBIDDEN", "You cannot grant that") });
    await box(dialog, "admin.access");
    await user.click(dialog.getByRole("button", { name: "Save" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("You cannot grant that");
  });
});

describe("RolesPage: delete", () => {
  it("warns when users still have the role and shows the refusal", async () => {
    const { api, user } = view({ [`DELETE ${ROLES}/r2`]: fail(409, "CONFLICT", "Role is assigned to 2 user(s)") });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Delete role REVIEWER" }));
    const dialog = await findDialog("Delete role REVIEWER?");
    expect(screen.getByText(/still assigned to users/)).toBeInTheDocument();

    await user.click(dialog.getByRole("button", { name: "Delete role" }));

    expect(await screen.findByText("Role is assigned to 2 user(s)")).toBeInTheDocument();
    expect(api.callsTo(`DELETE ${ROLES}/r2`)).toHaveLength(1);
  });

  it("deletes an unused role", async () => {
    const unused = makeRole({ id: "r3", name: "TEMP" });
    const { user } = view({ [`GET ${ROLES}`]: list([reviewer, unused]), [`DELETE ${ROLES}/r3`]: ok({}) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Delete role TEMP" }));
    const dialog = await findDialog("Delete role TEMP?");
    expect(screen.getByText("No users have this role.")).toBeInTheDocument();

    await user.click(dialog.getByRole("button", { name: "Delete role" }));

    expect(await screen.findByText("Role deleted")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Delete role TEMP?" })).not.toBeInTheDocument());
  });
});
