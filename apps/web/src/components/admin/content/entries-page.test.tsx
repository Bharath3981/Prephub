import { screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { EntryDetailM } from "@/lib/admin/types";
import { columnText, findDialog } from "@/test/dom";
import { makeCategory, makeEntry, makeSection } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { EntriesPage } from "./entries-page";

const M = "/api/v1/management";
const LIST = `GET ${M}/sections/s1/entries`;
const ALL = ["entry.view", "entry.create", "entry.edit", "entry.delete", "entry.publish"];

const category = makeCategory({ id: "c1", name: "JavaScript" });
const section = makeSection({ id: "s1", categoryId: "c1", name: "Questions" });
const closures = makeEntry({ id: "e1", title: "Closures", difficulty: "MEDIUM", status: "PUBLISHED", tags: [{ name: "Scope", slug: "scope" }] });
const hoisting = makeEntry({ id: "e2", title: "Hoisting" });
const promises = makeEntry({ id: "e3", title: "Async promises", difficulty: "HARD" });

const list = (entries: EntryDetailM[] = [closures, hoisting, promises], totalPages = 1, page = 1) =>
  ok({ entries }, { page, limit: 20, total: entries.length, totalPages });
const view = (routes: Routes = {}, permissions = ALL) =>
  renderWithApp(<EntriesPage sectionId="s1" />, {
    permissions,
    routes: {
      [`GET ${M}/sections/s1`]: ok({ section }),
      [`GET ${M}/categories/c1`]: ok({ category }),
      [LIST]: list(),
      ...routes,
    },
  });
const loaded = async () => {
  await screen.findByRole("link", { name: "Closures" });
  await screen.findByRole("heading", { name: "Questions" });
};
const choose = async (user: ReturnType<typeof view>["user"], option: string) => {
  await user.click(screen.getByRole("combobox", { name: "Show" }));
  await user.click(await screen.findByRole("option", { name: option }));
};

describe("EntriesPage: reading", () => {
  it("refuses a user without entry.view", async () => {
    const { api } = view({}, ["section.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(LIST)).toHaveLength(0);
  });

  it("lists the entries with status, difficulty and tags", async () => {
    view();
    await loaded();

    expect(screen.getByRole("link", { name: "Closures" })).toHaveAttribute("href", "/admin/content/entries/e1");
    expect(columnText(1)).toEqual(["Published", "Draft", "Draft"]);
    expect(columnText(2)).toEqual(["Medium", "–", "Hard"]);
    expect(columnText(3)).toEqual(["Scope", "–", "–"]);
    expect(await screen.findByRole("link", { name: "JavaScript" })).toHaveAttribute("href", "/admin/content/c1");
  });

  it("explains an empty section", async () => {
    view({ [LIST]: list([]) });
    expect(await screen.findByText("No entries here yet")).toBeInTheDocument();
  });

  it.each([
    ["the section", `GET ${M}/sections/s1`, "Section not found"],
    ["the entries", LIST, "Could not list entries"],
  ])("shows an error when %s cannot be loaded", async (_what, route, message) => {
    view({ [route]: fail(404, "NOT_FOUND", message) });
    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it("sorts the loaded rows", async () => {
    const { user } = view();
    await loaded();
    await user.click(screen.getByRole("button", { name: "Title" }));
    expect(columnText(0)).toEqual(["Async promises/e3", "Closures/e1", "Hoisting/e2"]);
  });
});

describe("EntriesPage: permissions", () => {
  it("offers no change controls to a user who can only view", async () => {
    view({}, ["entry.view"]);
    await loaded();
    expect(screen.queryByRole("link", { name: "New entry" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Edit / })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^(Delete|Move|Publish|Unpublish) / })).not.toBeInTheDocument();
  });

  it("links to a new entry in this section", async () => {
    view();
    expect(await screen.findByRole("link", { name: "New entry" })).toHaveAttribute("href", "/admin/content/entries/new?sectionId=s1");
  });

  it("does not let an editor without entry.publish change the status", async () => {
    view({}, ["entry.view", "entry.edit"]);
    await loaded();
    expect(screen.getByRole("link", { name: "Edit Closures" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Publish|Unpublish/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Delete / })).not.toBeInTheDocument();
  });
});

describe("EntriesPage: filter and pages", () => {
  it("asks for one status and goes back to the first page", async () => {
    const { api, user } = view({ [LIST]: (c) => list([closures], 3, Number(c.query.get("page"))) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Next →" }));
    await screen.findByText(/Page 2 of 3/);

    await choose(user, "Drafts");

    await screen.findByText(/Page 1 of 3/);
    const last = api.callsTo(LIST).at(-1)!;
    expect([last.query.get("status"), last.query.get("page"), last.query.get("limit")]).toEqual(["DRAFT", "1", "20"]);
  });

  it("moves between pages and stops at the ends", async () => {
    const { user } = view({ [LIST]: (c) => list([closures], 2, Number(c.query.get("page"))) });
    await loaded();
    expect(screen.getByRole("button", { name: "← Previous" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next →" }));
    await screen.findByText(/Page 2 of 2/);
    expect(screen.getByRole("button", { name: "Next →" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "← Previous" }));
    expect(await screen.findByText(/Page 1 of 2/)).toBeInTheDocument();
  });

  it("shows no pager for a single page", async () => {
    view();
    await loaded();
    expect(screen.queryByRole("button", { name: "Next →" })).not.toBeInTheDocument();
  });

  it("allows reordering only on the full list", async () => {
    const { user } = view();
    await loaded();
    expect(screen.getByRole("button", { name: "Move Closures down" })).toBeEnabled();

    await choose(user, "Published");

    await waitFor(() => expect(screen.queryByRole("button", { name: /^Move / })).not.toBeInTheDocument());
  });

  it("offers no reordering when the list has more than one page", async () => {
    view({ [LIST]: list(undefined, 2) });
    await loaded();
    expect(screen.queryByRole("button", { name: /^Move / })).not.toBeInTheDocument();
  });
});

describe("EntriesPage: actions", () => {
  it("saves a new order", async () => {
    const { api, user } = view({ [`POST ${M}/sections/s1/entries/reorder`]: ok({}) });
    await loaded();

    await user.click(screen.getByRole("button", { name: "Move Hoisting up" }));

    await waitFor(() => expect(revalidatePublicSite).toHaveBeenCalled());
    expect(api.callsTo(`POST ${M}/sections/s1/entries/reorder`)[0]?.body).toEqual({ ids: ["e2", "e1", "e3"] });
  });

  it.each([
    ["Publish Hoisting", "e2", "publish"],
    ["Unpublish Closures", "e1", "unpublish"],
  ])("%s", async (button, id, action) => {
    const route = `POST ${M}/entries/${id}/${action}`;
    const { api, user } = view({ [route]: ok({}) });
    await loaded();

    await user.click(screen.getByRole("button", { name: button }));

    expect(await screen.findByText("Status updated")).toBeInTheDocument();
    expect(api.callsTo(route)).toHaveLength(1);
    expect(api.callsTo(LIST)).toHaveLength(2);
    expect(revalidatePublicSite).toHaveBeenCalled();
  });

  it("shows why publishing failed", async () => {
    const { user } = view({ [`POST ${M}/entries/e2/publish`]: fail(409, "CONFLICT", "The section is a draft") });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Publish Hoisting" }));
    expect(await screen.findByText("The section is a draft")).toBeInTheDocument();
  });

  it("deletes only after confirmation", async () => {
    const { api, user } = view({ [`DELETE ${M}/entries/e2`]: ok({}) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Delete Hoisting" }));
    let dialog = await findDialog("Delete “Hoisting”?");
    await user.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(api.callsTo(`DELETE ${M}/entries/e2`)).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Delete Hoisting" }));
    dialog = await findDialog("Delete “Hoisting”?");
    await user.click(dialog.getByRole("button", { name: "Delete entry" }));

    expect(await screen.findByText("Entry deleted")).toBeInTheDocument();
    expect(api.callsTo(`DELETE ${M}/entries/e2`)).toHaveLength(1);
    expect(screen.queryByRole("heading", { name: "Delete “Hoisting”?" })).not.toBeInTheDocument();
  });
});
