import { screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { TagM } from "@/lib/admin/types";
import { columnText, findDialog } from "@/test/dom";
import { makeTag } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { TagsPage } from "./tags-page";

const BASE = "/api/v1/management/tags";
const MANAGE = ["tag.view", "tag.manage"];

const closures = makeTag({ id: "t1", name: "closures", slug: "closures", entryCount: 3 });
const async_ = makeTag({ id: "t2", name: "async", slug: "async", entryCount: 1 });
const old = makeTag({ id: "t3", name: "old", slug: "old", entryCount: 0 });

const list = (tags: TagM[] = [closures, async_, old], totalPages = 1, page = 1) =>
  ok({ tags }, { page, limit: 20, total: tags.length, totalPages });
const view = (routes: Routes = {}, permissions = MANAGE) =>
  renderWithApp(<TagsPage />, { permissions, routes: { [`GET ${BASE}`]: list(), ...routes } });
const loaded = () => screen.findByText("#closures");
const names = () => columnText(0).map((t) => t.split(" ")[0]);

describe("TagsPage: reading", () => {
  it("refuses a user without tag.view", async () => {
    const { api } = view({}, ["entry.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(0);
  });

  it("lists tags with their use, 20 at a time by name", async () => {
    const { api } = view();
    await loaded();

    expect(names()).toEqual(["#closures", "#async", "#old"]);
    expect(columnText(1)).toEqual(["3", "1", "unused"]);
    expect(api.callsTo(`GET ${BASE}`)[0]?.query.toString()).toBe("page=1&limit=20&sort=name");
  });

  it("offers no change controls without tag.manage", async () => {
    view({}, ["tag.view"]);
    await loaded();
    expect(screen.queryByRole("button", { name: /New tag|Remove unused|Rename|Merge|Delete/ })).not.toBeInTheDocument();
    expect(screen.queryByText("Actions")).not.toBeInTheDocument();
  });

  it("explains an empty result", async () => {
    view({ [`GET ${BASE}`]: list([]) });
    expect(await screen.findByText("No tags match")).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [`GET ${BASE}`]: fail(500, "INTERNAL", "Tags are unavailable") });
    expect(await screen.findByText("Tags are unavailable")).toBeInTheDocument();
  });

  it("searches once after typing stops, from page 1", async () => {
    const { api, user } = view({ [`GET ${BASE}`]: (c) => list(undefined, 2, Number(c.query.get("page"))) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Next →" }));
    await screen.findByText(/Page 2 of 2/);

    await user.type(screen.getByRole("textbox", { name: "Search tags" }), "clos ");

    await waitFor(() => expect(api.callsTo(`GET ${BASE}`).at(-1)?.query.get("search")).toBe("clos"));
    expect(api.callsTo(`GET ${BASE}`).at(-1)?.query.get("page")).toBe("1");
    const searches = api.callsTo(`GET ${BASE}`).map((c) => c.query.get("search")).filter(Boolean);
    expect(searches).toEqual(["clos"]);
  });

  it.each([["Unused only", "true"], ["In use", "false"]])("filters by usage: %s", async (option, value) => {
    const { api, user } = view();
    await loaded();
    await user.click(screen.getByRole("combobox", { name: "Usage" }));
    await user.click(await screen.findByRole("option", { name: option }));
    await waitFor(() => expect(api.callsTo(`GET ${BASE}`).at(-1)?.query.get("unused")).toBe(value));
  });

  it("moves between pages", async () => {
    const { user } = view({ [`GET ${BASE}`]: (c) => list(undefined, 2, Number(c.query.get("page"))) });
    await loaded();
    expect(screen.getByRole("button", { name: "← Previous" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next →" }));
    await screen.findByText(/Page 2 of 2/);
    await user.click(screen.getByRole("button", { name: "← Previous" }));
    expect(await screen.findByText(/Page 1 of 2/)).toBeInTheDocument();
  });

  it("sorts by use", async () => {
    const { user } = view();
    await loaded();
    await user.click(screen.getByRole("button", { name: "Entries" }));
    expect(names()).toEqual(["#old", "#async", "#closures"]);
  });
});

describe("TagsPage: create", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "New tag" }));
    return { ...app, dialog: await findDialog("New tag") };
  };

  it("creates a tag and reloads the list", async () => {
    const { api, user, dialog } = await open({ [`POST ${BASE}`]: ok({}, undefined, 201) });
    await user.type(dialog.getByLabelText("Name"), "  Rate limiting  ");
    await user.click(dialog.getByRole("button", { name: "Create tag" }));

    expect(await screen.findByText("Tag created")).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}`)[0]?.body).toEqual({ name: "Rate limiting" });
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);
    expect(revalidatePublicSite).toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: "New tag" })).not.toBeInTheDocument();
  });

  it.each([["", "Enter a name"], ["x".repeat(41), "At most 40 characters"]])("refuses the name %j", async (name, message) => {
    const { api, user, dialog } = await open();
    if (name) await user.type(dialog.getByLabelText("Name"), name);
    await user.click(dialog.getByRole("button", { name: "Create tag" }));

    expect(await dialog.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}`)).toHaveLength(0);
  });

  it("shows a duplicate error", async () => {
    const { user, dialog } = await open({ [`POST ${BASE}`]: fail(409, "CONFLICT", "A tag with this name already exists") });
    await user.type(dialog.getByLabelText("Name"), "closures");
    await user.click(dialog.getByRole("button", { name: "Create tag" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("already exists");
  });
});

describe("TagsPage: rename", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "Rename #closures" }));
    return { ...app, dialog: await findDialog("Rename tag") };
  };

  it("starts with the current name and saves the new one", async () => {
    const { api, user, dialog } = await open({ [`PATCH ${BASE}/t1`]: ok({}) });
    const name = dialog.getByLabelText("Name");
    expect(name).toHaveValue("closures");

    await user.clear(name);
    await user.type(name, "scope");
    await user.click(dialog.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Tag renamed")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}/t1`)[0]?.body).toEqual({ name: "scope" });
  });

  it("suggests merging when the name is taken", async () => {
    const { user, dialog } = await open({ [`PATCH ${BASE}/t1`]: fail(409, "CONFLICT", "A tag with this name already exists") });
    await user.click(dialog.getByRole("button", { name: "Save" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("Use Merge to combine two tags.");
  });
});

describe("TagsPage: merge", () => {
  const open = async (routes: Routes = {}) => {
    const app = view(routes);
    await loaded();
    await app.user.click(screen.getByRole("button", { name: "Merge #closures into another tag" }));
    return { ...app, dialog: await findDialog("Merge #closures") };
  };

  it("needs a target and does not offer the tag itself", async () => {
    const { user, dialog } = await open();
    expect(dialog.getByRole("button", { name: "Merge" })).toBeDisabled();

    await user.click(dialog.getByRole("combobox", { name: "Merge into" }));
    expect(await screen.findByRole("option", { name: "#async (1)" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /#closures/ })).not.toBeInTheDocument();
  });

  it.each([[1, "Merged. 1 entry moved."], [3, "Merged. 3 entries moved."]])("merges and reports %i moved", async (moved, message) => {
    const { api, user, dialog } = await open({ [`POST ${BASE}/t1/merge`]: ok({ movedEntries: moved }) });
    await user.click(dialog.getByRole("combobox", { name: "Merge into" }));
    await user.click(await screen.findByRole("option", { name: "#async (1)" }));
    await user.click(dialog.getByRole("button", { name: "Merge" }));

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(`POST ${BASE}/t1/merge`)[0]?.body).toEqual({ intoId: "t2" });
  });
});

describe("TagsPage: delete and clean up", () => {
  it.each([
    ["closures", "It is removed from its 3 entries."],
    ["async", "It is removed from its 1 entry."],
    ["old", "Nothing uses this tag."],
  ])("warns what deleting #%s removes", async (name, warning) => {
    const { user } = view();
    await loaded();
    await user.click(screen.getByRole("button", { name: `Delete #${name}` }));
    await findDialog(`Delete #${name}?`);
    expect(screen.getByRole("heading", { name: `Delete #${name}?` }).closest("dialog")).toHaveTextContent(warning);
  });

  it("deletes after confirmation", async () => {
    const { api, user } = view({ [`DELETE ${BASE}/t1`]: ok({}) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Delete #closures" }));
    await user.click((await findDialog("Delete #closures?")).getByRole("button", { name: "Delete tag" }));

    expect(await screen.findByText("Tag deleted")).toBeInTheDocument();
    expect(api.callsTo(`DELETE ${BASE}/t1`)[0]?.query.get("force")).toBe("true");
  });

  it.each([[1, "Removed 1 unused tag"], [4, "Removed 4 unused tags"]])("removes unused tags (%i)", async (deleted, message) => {
    const { api, user } = view({ [`POST ${BASE}/prune`]: ok({ deleted }) });
    await loaded();
    await user.click(screen.getByRole("button", { name: "Remove unused tags" }));
    const dialog = await findDialog("Remove all unused tags?");
    expect(api.callsTo(`POST ${BASE}/prune`)).toHaveLength(0);

    await user.click(dialog.getByRole("button", { name: "Remove unused" }));

    expect(await screen.findByText(message)).toBeInTheDocument();
  });
});
