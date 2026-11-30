import { screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { CategoryM } from "@/lib/admin/types";
import { columnText, findDialog } from "@/test/dom";
import { makeCategory } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { CategoriesPage } from "./categories-page";

const BASE = "/api/v1/management/categories";
const VIEW = ["category.view"];
const ALL = ["category.view", "category.create", "category.edit", "category.delete"];

const javascript = makeCategory({ id: "c1", name: "JavaScript", slug: "javascript", status: "PUBLISHED", visibility: "PUBLIC", sectionCount: 2 });
const aws = makeCategory({ id: "c2", name: "AWS", slug: "aws" });
const node = makeCategory({ id: "c3", name: "Node.js", slug: "node", description: "Server side" });

const list = (categories: CategoryM[] = [javascript, aws, node]) => ok({ categories });
const view = (routes: Routes = {}, permissions = ALL) =>
  renderWithApp(<CategoriesPage />, { permissions, routes: { [`GET ${BASE}`]: list(), ...routes } });
const names = () => columnText(0);
const loaded = () => screen.findByRole("link", { name: "JavaScript" });

describe("CategoriesPage: reading", () => {
  it("refuses a user without category.view and asks the API for nothing", async () => {
    const { api } = view({}, ["tag.view"]);

    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(0);
  });

  it("lists the categories with their address, status and section count", async () => {
    view();

    expect(await loaded()).toHaveAttribute("href", "/admin/content/c1");
    expect(names()).toEqual(["JavaScript/javascript", "AWS/aws", "Node.js/node"]);
    expect(columnText(1)).toEqual(["Published", "Draft", "Draft"]);
    expect(columnText(2)).toEqual(["Public", "Draft", "Draft"]);
    expect(columnText(3)).toEqual(["2", "0", "0"]);
  });

  it("explains an empty list", async () => {
    view({ [`GET ${BASE}`]: list([]) });
    expect(await screen.findByText("No categories yet")).toBeInTheDocument();
  });

  it("shows an error and loads again on request", async () => {
    let attempts = 0;
    const { user } = view({ [`GET ${BASE}`]: () => (++attempts === 1 ? fail(500, "INTERNAL", "Database is down") : list()) });

    expect(await screen.findByText("Database is down")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await loaded()).toBeInTheDocument();
  });

  it("offers no change buttons to a user who can only view", async () => {
    view({}, VIEW);
    await loaded();

    expect(screen.queryByRole("button", { name: "New category" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^(Edit|Delete|Move) / })).not.toBeInTheDocument();
  });

  it.each([
    ["category.create", "New category"],
    ["category.edit", "Edit AWS"],
    ["category.delete", "Delete AWS"],
  ])("%s shows only its own control", async (permission, button) => {
    view({}, ["category.view", permission]);
    await loaded();

    expect(screen.getByRole("button", { name: button })).toBeInTheDocument();
    for (const other of ["New category", "Edit AWS", "Delete AWS"].filter((b) => b !== button)) {
      expect(screen.queryByRole("button", { name: other })).not.toBeInTheDocument();
    }
  });
});

describe("CategoriesPage: order", () => {
  it("cannot move the first item up or the last one down", async () => {
    view();
    await loaded();

    expect(screen.getByRole("button", { name: "Move JavaScript up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Node.js down" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move AWS up" })).toBeEnabled();
  });

  it.each([
    ["Move AWS up", ["c2", "c1", "c3"]],
    ["Move AWS down", ["c1", "c3", "c2"]],
  ])("%s saves the new order", async (button, ids) => {
    const { api, user } = view({ [`POST ${BASE}/reorder`]: ok({}) });
    await loaded();

    await user.click(screen.getByRole("button", { name: button }));

    await waitFor(() => expect(revalidatePublicSite).toHaveBeenCalled());
    expect(api.callsTo(`POST ${BASE}/reorder`).map((c) => c.body)).toEqual([{ ids }]);
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2); // the list was loaded again
  });

  it("sorts by a column and blocks moving while sorted", async () => {
    const { user } = view();
    await loaded();

    await user.click(screen.getByRole("button", { name: "Name" }));

    expect(names()).toEqual(["AWS/aws", "JavaScript/javascript", "Node.js/node"]);
    expect(screen.getByRole("button", { name: "Move JavaScript up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move JavaScript down" })).toBeDisabled();
  });
});

describe("CategoriesPage: create", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "New category" }));
    return { ...app, dialog: await findDialog("New category") };
  };

  it("fills the address from the name until the address is edited", async () => {
    const { user, dialog } = await open();
    const name = dialog.getByLabelText("Name");
    const slug = dialog.getByLabelText("Address (slug)");

    await user.type(name, "System Design");
    expect(slug).toHaveValue("system-design");

    await user.clear(slug);
    await user.type(slug, "design");
    await user.type(name, " Basics");
    expect(slug).toHaveValue("design");
  });

  it("creates the category, closes the dialog, reloads the list and updates the public site", async () => {
    const { api, user, dialog } = await open({ [`POST ${BASE}`]: ok({}, undefined, 201) });

    await user.type(dialog.getByLabelText("Name"), "System Design");
    await user.click(dialog.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "Published" }));
    await user.click(dialog.getByRole("combobox", { name: "Who can see it" }));
    await user.click(await screen.findByRole("option", { name: "Everyone" }));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Category created")).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}`).map((c) => c.body)).toEqual([
      { name: "System Design", slug: "system-design", description: null, status: "PUBLISHED", visibility: "PUBLIC" },
    ]);
    expect(screen.queryByRole("heading", { name: "New category" })).not.toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);
    expect(revalidatePublicSite).toHaveBeenCalledTimes(1);
  });

  it("checks the form before sending anything", async () => {
    const { api, user, dialog } = await open();

    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText("Enter a name")).toBeInTheDocument();
    expect(dialog.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(api.callsTo(`POST ${BASE}`)).toHaveLength(0);
  });

  it("does not publish a category that nobody can see", async () => {
    const { api, user, dialog } = await open();

    await user.type(dialog.getByLabelText("Name"), "Secrets");
    await user.click(dialog.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "Published" }));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText("A published category needs a visibility other than Draft")).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}`)).toHaveLength(0);
  });

  it("shows a field error from the API next to the field and stays open", async () => {
    const invalid = fail(422, "VALIDATION", "Validation failed", [{ path: "body.slug", message: "this word is reserved" }]);
    const { user, dialog } = await open({ [`POST ${BASE}`]: invalid });

    await user.type(dialog.getByLabelText("Name"), "Admin");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText("this word is reserved")).toBeInTheDocument();
    expect(dialog.getByLabelText("Address (slug)")).toHaveAttribute("aria-invalid", "true");
    expect(revalidatePublicSite).not.toHaveBeenCalled();
  });

  it.each([
    [409, "CONFLICT", "That slug is already used"],
    [403, "FORBIDDEN", "You do not have permission"],
    [500, "INTERNAL", "Something broke"],
  ])("shows a %i error inside the dialog", async (status, code, message) => {
    const { user, dialog } = await open({ [`POST ${BASE}`]: fail(status, code, message) });

    await user.type(dialog.getByLabelText("Name"), "Redis");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByRole("alert")).toHaveTextContent(message);
  });

  it("starts empty again after cancel", async () => {
    const { user, dialog } = await open();
    await user.type(dialog.getByLabelText("Name"), "Half typed");

    await user.click(dialog.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "New category" }));

    expect((await findDialog("New category")).getByLabelText("Name")).toHaveValue("");
  });
});

describe("CategoriesPage: edit", () => {
  it("starts with the saved values, keeps the address and saves a PATCH", async () => {
    const { api, user } = view({ [`PATCH ${BASE}/c3`]: ok({}) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Edit Node.js" }));
    const dialog = await findDialog("Edit category");

    const name = dialog.getByLabelText("Name");
    expect(name).toHaveValue("Node.js");
    expect(dialog.getByLabelText("Description")).toHaveValue("Server side");

    await user.clear(name);
    await user.type(name, "Node");
    expect(dialog.getByLabelText("Address (slug)")).toHaveValue("node"); // does not follow the name
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Category saved")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}/c3`)[0]?.body).toEqual({
      name: "Node", slug: "node", description: "Server side", status: "DRAFT", visibility: "DRAFT",
    });
  });
});

describe("CategoriesPage: delete", () => {
  const open = async (name: string, routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: `Delete ${name}` }));
    return { ...app, dialog: await findDialog(`Delete “${name}”?`) };
  };

  it("warns what else will be deleted", async () => {
    const { dialog } = await open("JavaScript");
    expect(dialog.getByText(/This also deletes its/)).toHaveTextContent("2 section(s) and every entry inside them");
  });

  it("says when nothing else is lost", async () => {
    const { dialog } = await open("AWS");
    expect(dialog.getByText("This category is empty, so nothing else is lost.")).toBeInTheDocument();
  });

  it("deletes nothing when cancelled", async () => {
    const { api, user, dialog } = await open("AWS");
    await user.click(dialog.getByRole("button", { name: "Cancel" }));

    expect(api.calls.filter((c) => c.method === "DELETE")).toHaveLength(0);
    expect(screen.queryByRole("heading", { name: "Delete “AWS”?" })).not.toBeInTheDocument();
  });

  it("deletes with its contents after confirmation", async () => {
    const { api, user, dialog } = await open("JavaScript", { [`DELETE ${BASE}/c1`]: ok({}) });
    await user.click(dialog.getByRole("button", { name: "Delete category" }));

    expect(await screen.findByText("Category deleted")).toBeInTheDocument();
    expect(api.callsTo(`DELETE ${BASE}/c1`)[0]?.query.get("cascade")).toBe("true");
    expect(screen.queryByRole("heading", { name: "Delete “JavaScript”?" })).not.toBeInTheDocument();
    expect(revalidatePublicSite).toHaveBeenCalled();
  });

  it("keeps the dialog open and shows why when the API refuses", async () => {
    const { user, dialog } = await open("AWS", { [`DELETE ${BASE}/c2`]: fail(403, "FORBIDDEN", "You cannot delete this") });
    await user.click(dialog.getByRole("button", { name: "Delete category" }));

    expect(await screen.findByText("You cannot delete this")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Delete “AWS”?" })).toBeInTheDocument();
  });
});
