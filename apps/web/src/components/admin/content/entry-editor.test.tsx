import { act, screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { Kind } from "@/lib/api/types";
import type { EntryDetailM } from "@/lib/admin/types";
import { findDialog } from "@/test/dom";
import { makeCategory, makeEntry, makeSection, makeTag } from "@/test/factories";
import { fail, ok, type Routes } from "@/test/fake-api";
import { router } from "@/test/navigation";
import { renderWithApp } from "@/test/render";
import { EntryEditor } from "./entry-editor";

const M = "/api/v1/management";
const ALL = ["entry.view", "entry.create", "entry.edit", "entry.delete", "entry.publish"];
const CREATE = `POST ${M}/sections/s1/entries`;
const PATCH = `PATCH ${M}/entries/e1`;

const category = makeCategory({ id: "c1", name: "JavaScript" });
const sectionOf = (kind: Kind) => makeSection({ id: "s1", categoryId: "c1", name: "My section", kind });
const saved = makeEntry({
  id: "e1", sectionId: "s1", title: "Closures", slug: "closures", summary: "Short", body: "# Closures", difficulty: "EASY",
  tags: [{ name: "Scope", slug: "scope" }], meta: { followUps: ["Why?", "When?"], group: "Basics" },
});

interface Setup { kind?: Kind; entry?: EntryDetailM; routes?: Routes; permissions?: string[] }

function view(entryId: string, { kind = "QUESTION", entry = saved, routes = {}, permissions = ALL }: Setup = {}) {
  let current = entry;
  return renderWithApp(<EntryEditor entryId={entryId} sectionId={entryId === "new" ? "s1" : undefined} />, {
    permissions,
    routes: {
      [`GET ${M}/sections/s1`]: ok({ section: sectionOf(kind) }),
      [`GET ${M}/categories/c1`]: ok({ category }),
      [`GET ${M}/tags`]: ok({ tags: [makeTag({ name: "Async" })] }),
      [`GET ${M}/entries/e1`]: () => ok({ entry: current }),
      [PATCH]: (call) => {
        current = { ...current, title: (call.body as { title: string }).title };
        return ok({ entry: current });
      },
      ...routes,
    },
  });
}
const field = (name: string) => screen.getByLabelText(name);
const newEntry = async (setup: Setup = {}) => {
  const app = view("new", setup);
  await screen.findByRole("heading", { name: "New entry" });
  return app;
};
const existing = async (setup: Setup = {}) => {
  const app = view("e1", setup);
  await waitFor(() => expect(field("Title")).toHaveValue((setup.entry ?? saved).title));
  return app;
};
const created = ok({ entry: makeEntry({ id: "e9" }) }, undefined, 201);
const fill = async (user: ReturnType<typeof view>["user"], title = "Event loop", body = "Text") => {
  await user.type(field("Title"), title);
  await user.type(field("Content (Markdown)"), body);
};

describe("EntryEditor: opening", () => {
  it("refuses a user without entry.view", async () => {
    view("e1", { permissions: ["section.view"] });
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
  });

  it("asks to start from a section when a new entry has none", async () => {
    renderWithApp(<EntryEditor entryId="new" />, { permissions: ALL, routes: { [`GET ${M}/tags`]: ok({ tags: [] }) } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Open this page from a section");
  });

  it("shows an error when the entry cannot be loaded", async () => {
    view("e1", { routes: { [`GET ${M}/entries/e1`]: fail(404, "NOT_FOUND", "Entry not found") } });
    expect(await screen.findByText("Entry not found")).toBeInTheDocument();
  });

  it("shows an error when the section of a new entry cannot be loaded, and can try again", async () => {
    let attempts = 0;
    const section = () => (++attempts === 1 ? fail(500, "INTERNAL", "Section is unavailable") : ok({ section: sectionOf("QUESTION") }));
    const { user } = view("new", { routes: { [`GET ${M}/sections/s1`]: section } });
    expect(await screen.findByText("Section is unavailable")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByRole("heading", { name: "New entry" })).toBeInTheDocument();
  });

  it("still opens a saved entry when only its section cannot be loaded", async () => {
    await existing({ routes: { [`GET ${M}/sections/s1`]: fail(500, "INTERNAL", "Section is unavailable") } });
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
    expect(screen.queryByText("Section is unavailable")).not.toBeInTheDocument();
  });

  it("fills the form with the saved entry", async () => {
    await existing();

    expect(field("Address (slug)")).toHaveValue("closures");
    expect(field("One-line summary")).toHaveValue("Short");
    expect(field("Content (Markdown)")).toHaveValue("# Closures");
    expect(field("Follow-up questions")).toHaveValue("Why?\nWhen?");
    expect(field("Side-panel group")).toHaveValue("Basics");
    expect(screen.getByRole("combobox", { name: "Difficulty" })).toHaveTextContent("Easy");
    expect(screen.getByText("#Scope")).toBeInTheDocument();
    expect(screen.getByText(/Not published yet/)).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "My section" })).toHaveAttribute("href", "/admin/content/sections/s1");
  });

  it.each<[Kind, string[], string[]]>([
    ["QUESTION", ["Difficulty", "Follow-up questions"], ["Reading time (minutes)", "Scenario", "Language"]],
    ["CONCEPT", ["Reading time (minutes)"], ["Difficulty", "Scenario", "Language"]],
    ["EXAMPLE", ["Scenario", "Language"], ["Difficulty", "Reading time (minutes)"]],
  ])("a %s entry shows only its own fields", async (kind, shown, hidden) => {
    await newEntry({ kind });
    for (const name of [...shown, "Side-panel group", "Tags"]) expect(screen.getByLabelText(name)).toBeInTheDocument();
    for (const name of hidden) expect(screen.queryByLabelText(name)).not.toBeInTheDocument();
  });
});

describe("EntryEditor: create", () => {
  it("builds the address from the title until it is edited", async () => {
    const { user } = await newEntry();
    await user.type(field("Title"), "What is a closure?");
    expect(field("Address (slug)")).toHaveValue("what-is-a-closure");

    await user.clear(field("Address (slug)"));
    await user.type(field("Address (slug)"), "closures");
    await user.type(field("Title"), "!");
    expect(field("Address (slug)")).toHaveValue("closures");
  });

  it("sends only what was filled in, then opens the new entry", async () => {
    const { api, user } = await newEntry({ routes: { [CREATE]: created } });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/admin/content/entries/e9"));
    expect(api.callsTo(CREATE)[0]?.body).toEqual({ title: "Event loop", slug: "event-loop", summary: null, body: "Text", tags: [] });
    expect(screen.getByText("Entry created as a draft")).toBeInTheDocument();
    expect(revalidatePublicSite).toHaveBeenCalled();
  });

  it("sends question details, with one follow-up per line", async () => {
    const { api, user } = await newEntry({ routes: { [CREATE]: created } });
    await fill(user);
    await user.click(screen.getByRole("combobox", { name: "Difficulty" }));
    await user.click(await screen.findByRole("option", { name: "Hard" }));
    await user.type(field("Follow-up questions"), "  First?  {Enter}{Enter}Second?");
    await user.type(field("Side-panel group"), " Runtime ");
    await user.type(field("Tags"), "Async{Enter}");
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    await waitFor(() => expect(api.callsTo(CREATE)).toHaveLength(1));
    expect(api.callsTo(CREATE)[0]?.body).toMatchObject({
      difficulty: "HARD", tags: ["Async"], meta: { followUps: ["First?", "Second?"], group: "Runtime" },
    });
  });

  it("sends the reading time of a concept as a number", async () => {
    const { api, user } = await newEntry({ kind: "CONCEPT", routes: { [CREATE]: created } });
    await fill(user);
    await user.type(field("Reading time (minutes)"), "7");
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    await waitFor(() => expect(api.callsTo(CREATE)).toHaveLength(1));
    expect(api.callsTo(CREATE)[0]?.body).toMatchObject({ meta: { readingMinutes: 7 } });
    expect(api.callsTo(CREATE)[0]?.body).not.toHaveProperty("difficulty");
  });

  it("sends the scenario and language of an example", async () => {
    const { api, user } = await newEntry({ kind: "EXAMPLE", routes: { [CREATE]: created } });
    await fill(user);
    await user.type(field("Scenario"), " A checkout ");
    await user.type(field("Language"), "typescript");
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    await waitFor(() => expect(api.callsTo(CREATE)).toHaveLength(1));
    expect(api.callsTo(CREATE)[0]?.body).toMatchObject({ meta: { scenario: "A checkout", language: "typescript" } });
  });

  it("checks the form before sending", async () => {
    const { api, user } = await newEntry();
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    expect(await screen.findByText("Enter a title")).toBeInTheDocument();
    expect(screen.getByText("Write something")).toBeInTheDocument();
    expect(api.callsTo(CREATE)).toHaveLength(0);
  });

  it("shows an API field error next to the field", async () => {
    const invalid = fail(422, "VALIDATION", "Validation failed", [{ path: "body.slug", message: "already used in this section" }]);
    const { user } = await newEntry({ routes: { [CREATE]: invalid } });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    expect(await screen.findByText("already used in this section")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("shows errors that belong to no field above the form, and keeps the text", async () => {
    const invalid = fail(422, "VALIDATION", "Validation failed", [{ path: "body.meta.group", message: "group is too long" }]);
    const { user } = await newEntry({ routes: { [CREATE]: invalid } });
    await fill(user);
    await user.click(screen.getByRole("button", { name: "Create draft" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("group is too long");
    expect(field("Title")).toHaveValue("Event loop");
  });

  it("has no Create button without entry.create", async () => {
    await newEntry({ permissions: ["entry.view", "entry.edit"] });
    expect(screen.queryByRole("button", { name: "Create draft" })).not.toBeInTheDocument();
  });
});

describe("EntryEditor: edit", () => {
  const save = () => screen.getByRole("button", { name: "Save changes" });

  it("enables Save only after a change, and disables it again once saved", async () => {
    const { api, user } = await existing();
    expect(save()).toBeDisabled();

    await user.type(field("Title"), " explained");
    expect(save()).toBeEnabled();
    await user.click(save());

    expect(await screen.findByText("Entry saved")).toBeInTheDocument();
    await waitFor(() => expect(save()).toBeDisabled());
    expect(api.callsTo(PATCH)[0]?.body).toEqual({
      title: "Closures explained", slug: "closures", summary: "Short", body: "# Closures", tags: ["Scope"],
      difficulty: "EASY", meta: { followUps: ["Why?", "When?"], group: "Basics" },
    });
  });

  it("sends null to clear the difficulty, summary and details", async () => {
    const { api, user } = await existing();
    await user.clear(field("One-line summary"));
    await user.clear(field("Follow-up questions"));
    await user.clear(field("Side-panel group"));
    await user.click(screen.getByRole("combobox", { name: "Difficulty" }));
    await user.click(await screen.findByRole("option", { name: "Not set" }));
    await user.click(save());

    await waitFor(() => expect(api.callsTo(PATCH)).toHaveLength(1));
    expect(api.callsTo(PATCH)[0]?.body).toMatchObject({ summary: null, difficulty: null, meta: null });
  });

  it("warns before the tab is closed with unsaved changes", async () => {
    const { user } = await existing();
    const leaving = () => {
      const event = new Event("beforeunload", { cancelable: true });
      act(() => void window.dispatchEvent(event));
      return event.defaultPrevented;
    };
    expect(leaving()).toBe(false);

    await user.type(field("Title"), "x");
    expect(leaving()).toBe(true);
  });

  it("has no Save button without entry.edit", async () => {
    await existing({ permissions: ["entry.view", "entry.create"] });
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
  });
});

describe("EntryEditor: publish and delete", () => {
  it.each<["DRAFT" | "PUBLISHED", string, string]>([
    ["DRAFT", "Publish", "publish"],
    ["PUBLISHED", "Unpublish (back to draft)", "unpublish"],
  ])("a %s entry can %s", async (status, button, action) => {
    const route = `POST ${M}/entries/e1/${action}`;
    const entry = { ...saved, status, publishedAt: status === "PUBLISHED" ? "2026-03-05T12:00:00Z" : null };
    const { api, user } = await existing({ entry, routes: { [route]: ok({}) } });

    await user.click(screen.getByRole("button", { name: button }));

    expect(await screen.findByText("Status updated")).toBeInTheDocument();
    expect(api.callsTo(route)).toHaveLength(1);
  });

  it("must be saved before it can be published", async () => {
    const { user } = await existing();
    await user.type(field("Title"), "x");

    expect(screen.getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(screen.getByText("Save your changes before publishing.")).toBeInTheDocument();
  });

  it("hides publish and delete without their permissions", async () => {
    await existing({ permissions: ["entry.view", "entry.edit"] });
    expect(screen.queryByRole("button", { name: "Publish" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete this entry" })).not.toBeInTheDocument();
  });

  it("deletes after confirmation and goes back to the list", async () => {
    const { api, user } = await existing({ routes: { [`DELETE ${M}/entries/e1`]: ok({}) } });
    await user.click(screen.getByRole("button", { name: "Delete this entry" }));
    const dialog = await findDialog("Delete this entry?");
    expect(api.callsTo(`DELETE ${M}/entries/e1`)).toHaveLength(0);

    await user.click(dialog.getByRole("button", { name: "Delete entry" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/admin/content/sections/s1"));
    expect(api.callsTo(`DELETE ${M}/entries/e1`)).toHaveLength(1);
  });
});

describe("EntryEditor: preview", () => {
  const PREVIEW = `POST ${M}/markdown/preview`;

  it("shows the API's HTML for the current text", async () => {
    const { api, user } = await existing({ routes: { [PREVIEW]: ok({ html: "<h1>Rendered closures</h1>" }) } });
    await user.click(screen.getByRole("tab", { name: "preview" }));

    expect(await screen.findByRole("heading", { name: "Rendered closures" })).toBeInTheDocument();
    expect(api.callsTo(PREVIEW)[0]?.body).toEqual({ markdown: "# Closures" });
    expect(field("Content (Markdown)")).toHaveValue("# Closures"); // still there behind the preview

    await user.click(screen.getByRole("tab", { name: "write" }));
    expect(screen.queryByRole("heading", { name: "Rendered closures" })).not.toBeInTheDocument();
  });

  it("says there is nothing to preview", async () => {
    const { api, user } = await newEntry();
    await user.click(screen.getByRole("tab", { name: "preview" }));

    expect(screen.getByText("Nothing to preview yet.")).toBeInTheDocument();
    expect(api.callsTo(PREVIEW)).toHaveLength(0);
  });

  it("says when the preview cannot be loaded", async () => {
    const { user } = await existing({ routes: { [PREVIEW]: fail(500, "INTERNAL", "x") } });
    await user.click(screen.getByRole("tab", { name: "preview" }));
    expect(await screen.findByText("The preview could not be loaded.")).toBeInTheDocument();
  });
});
