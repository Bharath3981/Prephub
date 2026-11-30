import { screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { SectionM } from "@/lib/admin/types";
import { columnText, findDialog } from "@/test/dom";
import { makeCategory, makeSection } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { SectionsPage } from "./sections-page";

const M = "/api/v1/management";
const LIST = `GET ${M}/categories/c1/sections`;
const ALL = ["section.view", "section.create", "section.edit", "section.delete"];

const category = makeCategory({ id: "c1", name: "JavaScript", slug: "javascript" });
const basics = makeSection({ id: "s1", categoryId: "c1", name: "Basics", slug: "basics", kind: "CONCEPT", status: "PUBLISHED", entryCount: 1 });
const questions = makeSection({ id: "s2", categoryId: "c1", name: "Questions", slug: "questions", entryCount: 5 });
const examples = makeSection({ id: "s3", categoryId: "c1", name: "Examples", slug: "examples", kind: "EXAMPLE" });

const list = (sections: SectionM[] = [basics, questions, examples]) => ok({ sections });
const view = (routes: Routes = {}, permissions = ALL) =>
  renderWithApp(<SectionsPage categoryId="c1" />, {
    permissions,
    routes: { [`GET ${M}/categories/c1`]: ok({ category }), [LIST]: list(), ...routes },
  });
const loaded = async () => {
  await screen.findByRole("link", { name: "Basics" });
  await screen.findByRole("heading", { name: "JavaScript" });
};

describe("SectionsPage: reading", () => {
  it("refuses a user without section.view", async () => {
    const { api } = view({}, ["category.view"]);

    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(LIST)).toHaveLength(0);
  });

  it("shows the category and its sections", async () => {
    view();
    await loaded();

    expect(screen.getByRole("link", { name: "Basics" })).toHaveAttribute("href", "/admin/content/sections/s1");
    expect(columnText(0)).toEqual(["Basics/javascript/basics", "Questions/javascript/questions", "Examples/javascript/examples"]);
    expect(columnText(1)).toEqual(["Concept", "Question", "Example"]);
    expect(columnText(3)).toEqual(["1", "5", "0"]);
  });

  it("explains an empty category", async () => {
    view({ [LIST]: list([]) });
    expect(await screen.findByText("No sections yet")).toBeInTheDocument();
  });

  it.each([
    ["the category", `GET ${M}/categories/c1`, "Category not found"],
    ["the sections", LIST, "Could not list sections"],
  ])("shows an error when %s cannot be loaded", async (_what, route, message) => {
    view({ [route]: fail(404, "NOT_FOUND", message) });
    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("offers no change buttons to a user who can only view", async () => {
    view({}, ["section.view"]);
    await loaded();
    expect(screen.queryByRole("button", { name: "New section" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^(Edit|Delete|Move) / })).not.toBeInTheDocument();
  });
});

describe("SectionsPage: order", () => {
  it("moves a section and saves the new order", async () => {
    const { api, user } = view({ [`POST ${M}/categories/c1/sections/reorder`]: ok({}) });
    await loaded();
    expect(screen.getByRole("button", { name: "Move Basics up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Examples down" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Move Basics down" }));

    await waitFor(() => expect(revalidatePublicSite).toHaveBeenCalled());
    expect(api.callsTo(`POST ${M}/categories/c1/sections/reorder`)[0]?.body).toEqual({ ids: ["s2", "s1", "s3"] });
  });

  it("sorts by entries and blocks moving while sorted", async () => {
    const { user } = view();
    await loaded();

    await user.click(screen.getByRole("button", { name: "Entries" }));

    expect(columnText(3)).toEqual(["0", "1", "5"]);
    expect(screen.getByRole("button", { name: "Move Basics down" })).toBeDisabled();
  });
});

describe("SectionsPage: create", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "New section" }));
    return { ...app, dialog: await findDialog("New section") };
  };

  it("creates a question section as a draft by default", async () => {
    const { api, user, dialog } = await open({ [`POST ${M}/categories/c1/sections`]: ok({}, undefined, 201) });

    await user.type(dialog.getByLabelText("Name"), "Async Programming");
    expect(dialog.getByLabelText("Address (slug)")).toHaveValue("async-programming");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Section created")).toBeInTheDocument();
    expect(api.callsTo(`POST ${M}/categories/c1/sections`)[0]?.body).toEqual({
      name: "Async Programming", slug: "async-programming", description: null, kind: "QUESTION", status: "DRAFT",
    });
    expect(screen.queryByRole("heading", { name: "New section" })).not.toBeInTheDocument();
    expect(api.callsTo(LIST)).toHaveLength(2);
  });

  it("sends the chosen kind", async () => {
    const { api, user, dialog } = await open({ [`POST ${M}/categories/c1/sections`]: ok({}) });
    await user.type(dialog.getByLabelText("Name"), "Stories");
    await user.click(dialog.getByRole("combobox", { name: "Kind of content" }));
    await user.click(await screen.findByRole("option", { name: "Real-world examples" }));
    await user.click(dialog.getByRole("button", { name: "Save" }));

    await screen.findByText("Section created");
    expect(api.callsTo(`POST ${M}/categories/c1/sections`)[0]?.body).toMatchObject({ kind: "EXAMPLE" });
  });

  it("checks the form first", async () => {
    const { api, user, dialog } = await open();
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByText("Enter a name")).toBeInTheDocument();
    expect(api.calls.filter((c) => c.method === "POST")).toHaveLength(0);
  });

  it("shows a conflict inside the dialog", async () => {
    const { user, dialog } = await open({ [`POST ${M}/categories/c1/sections`]: fail(409, "CONFLICT", "Slug already used here") });
    await user.type(dialog.getByLabelText("Name"), "Basics");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await dialog.findByRole("alert")).toHaveTextContent("Slug already used here");
  });
});

describe("SectionsPage: edit", () => {
  const open = async (name: string, routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: `Edit ${name}` }));
    return { ...app, dialog: await findDialog("Edit section") };
  };

  it("locks the kind of a section that has entries and does not send it", async () => {
    const { api, user, dialog } = await open("Questions", { [`PATCH ${M}/sections/s2`]: ok({}) });
    expect(dialog.getByRole("combobox", { name: "Kind of content" })).toBeDisabled();
    expect(dialog.getByText("Locked: this section already has entries.")).toBeInTheDocument();

    await user.type(dialog.getByLabelText("Description"), "Interview questions");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    await screen.findByText("Section saved");
    const body = api.callsTo(`PATCH ${M}/sections/s2`)[0]?.body;
    expect(body).toEqual({ name: "Questions", slug: "questions", description: "Interview questions", status: "DRAFT" });
  });

  it("allows changing the kind of an empty section", async () => {
    const { api, user, dialog } = await open("Examples", { [`PATCH ${M}/sections/s3`]: ok({}) });
    expect(dialog.getByRole("combobox", { name: "Kind of content" })).toBeEnabled();

    await user.click(dialog.getByRole("button", { name: "Save" }));

    await screen.findByText("Section saved");
    expect(api.callsTo(`PATCH ${M}/sections/s3`)[0]?.body).toMatchObject({ kind: "EXAMPLE" });
  });
});

describe("SectionsPage: delete", () => {
  it.each([
    ["Basics", "This also deletes its 1 entry."],
    ["Questions", "This also deletes its 5 entries."],
    ["Examples", "This section is empty."],
  ])("warns what deleting %s removes", async (name, warning) => {
    const { user } = view();
    await loaded();
    await user.click(screen.getByRole("button", { name: `Delete ${name}` }));

    await findDialog(`Delete “${name}”?`);
    const dialog = screen.getByRole("heading", { name: `Delete “${name}”?` }).closest("dialog");
    expect(dialog).toHaveTextContent(warning);
  });

  it("deletes with its entries after confirmation", async () => {
    const { api, user } = view({ [`DELETE ${M}/sections/s2`]: ok({}) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Delete Questions" }));
    await user.click((await findDialog("Delete “Questions”?")).getByRole("button", { name: "Delete section" }));

    expect(await screen.findByText("Section deleted")).toBeInTheDocument();
    expect(api.callsTo(`DELETE ${M}/sections/s2`)[0]?.query.get("cascade")).toBe("true");
    expect(revalidatePublicSite).toHaveBeenCalled();
  });
});
