import { screen, waitFor } from "@testing-library/react";
import type { AuditItem } from "@/lib/admin/types";
import { columnText } from "@/test/dom";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { AuditPage } from "./audit-page";

const BASE = "/api/v1/management/audit-logs";

const event = (id: string, overrides: Partial<AuditItem> = {}): AuditItem => ({
  id, createdAt: "2026-03-05T12:00:00Z", action: "entry.updated", outcome: "SUCCESS",
  actor: { id: "u1", email: "asha@example.test", role: "EDITOR" }, entityType: "Entry", entityId: "e1", ip: "10.0.0.1",
  userAgent: null, requestId: "req-1", ...overrides,
});
const updated = event("a1");
const failed = event("a2", { action: "auth.login_failed", outcome: "FAILURE", actor: null, entityType: null });

const page = (logs: AuditItem[], nextCursor: string | null = null) => ok({ logs }, { limit: 25, hasMore: !!nextCursor, nextCursor });
const view = (routes: Routes = {}, permissions = ["audit.view"]) =>
  renderWithApp(<AuditPage />, {
    permissions,
    routes: {
      [`GET ${BASE}`]: page([updated, failed]),
      [`GET ${BASE}/actions`]: ok({ actions: [{ action: "entry.updated", count: 4 }] }),
      ...routes,
    },
  });
const loaded = () => screen.findByText("asha@example.test");

describe("AuditPage", () => {
  it("refuses a user without audit.view", async () => {
    const { api } = view({}, ["settings.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(0);
  });

  it("lists events, including anonymous failures", async () => {
    const { api } = view();
    await loaded();

    expect(columnText(1)).toEqual(["asha@example.testEDITOR", "anonymous"]);
    expect(columnText(2)).toEqual(["entry.updated", "auth.login_failed"]);
    expect(columnText(3)).toEqual(["Success", "Failure"]);
    expect(columnText(4)).toEqual(["Entry", "–"]);
    expect(screen.getByText("2 events loaded")).toBeInTheDocument();
    expect(screen.getByText("End of the log")).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)[0]?.query.toString()).toBe("limit=25");
  });

  it("offers no way to change the log", async () => {
    view();
    await loaded();
    expect(screen.queryByRole("button", { name: /delete|edit|new/i })).not.toBeInTheDocument();
  });

  it("explains an empty result and a loading error", async () => {
    view({ [`GET ${BASE}`]: page([]) });
    expect(await screen.findByText("No events match these filters")).toBeInTheDocument();
    expect(screen.getByText("0 events loaded")).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [`GET ${BASE}`]: fail(500, "INTERNAL", "The log is unavailable") });
    expect(await screen.findByText("The log is unavailable")).toBeInTheDocument();
  });

  it("filters by action, result and person", async () => {
    const { api, user } = view();
    await loaded();
    const last = () => api.callsTo(`GET ${BASE}`).at(-1)!.query;

    await user.click(screen.getByRole("combobox", { name: /Action/ }));
    await user.click(await screen.findByRole("option", { name: "entry.updated (4)" }));
    await waitFor(() => expect(last().get("action")).toBe("entry.updated"));

    await user.click(screen.getByRole("combobox", { name: /Result/ }));
    await user.click(await screen.findByRole("option", { name: "Failure" }));
    await waitFor(() => expect(last().get("outcome")).toBe("FAILURE"));

    await user.type(screen.getByLabelText("Who (email)"), "asha");
    await waitFor(() => expect(last().get("actor")).toBe("asha"));
  });

  it("filters by whole days in the reader's time zone", async () => {
    const { api, user } = view();
    await loaded();

    await user.type(screen.getByLabelText("From"), "2026-03-01");
    await user.type(screen.getByLabelText("To"), "2026-03-02");

    await waitFor(() => expect(api.callsTo(`GET ${BASE}`).at(-1)!.query.get("to")).not.toBeNull());
    const query = api.callsTo(`GET ${BASE}`).at(-1)!.query;
    expect(query.get("from")).toBe(new Date("2026-03-01T00:00:00").toISOString());
    expect(query.get("to")).toBe(new Date("2026-03-02T23:59:59.999").toISOString());
  });

  it("loads the next page with the cursor and keeps the earlier ones", async () => {
    const { api, user } = view({
      [`GET ${BASE}`]: (c) => (c.query.get("cursor") === "next-1" ? page([failed]) : page([updated], "next-1")),
    });
    await loaded();

    await user.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByText("2 events loaded")).toBeInTheDocument();
    expect(screen.getByText("asha@example.test")).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("fetches details only when a row is opened, and closes it again", async () => {
    const { api, user } = view({
      [`GET ${BASE}/a1`]: ok({ log: { ...updated, before: { title: "Old" }, after: { title: "New" } } }),
    });
    await loaded();
    expect(api.callsTo(`GET ${BASE}/a1`)).toHaveLength(0);

    await user.click(screen.getAllByRole("button", { name: "Show details" })[0]!);

    expect(await screen.findByText(/"title": "New"/)).toBeInTheDocument();
    expect(screen.getByText(/"title": "Old"/)).toBeInTheDocument();
    expect(screen.getByText(/From 10.0.0.1/)).toHaveTextContent("req-1");

    await user.click(screen.getByRole("button", { name: "Hide details" }));
    expect(screen.queryByText(/"title": "New"/)).not.toBeInTheDocument();
  });

  it("shows dashes for details that are missing", async () => {
    const empty = { ...failed, ip: null, requestId: null, entityId: null, before: null, after: null };
    const { user } = view({ [`GET ${BASE}/a2`]: ok({ log: empty }) });
    await loaded();
    await user.click(screen.getAllByRole("button", { name: "Show details" })[1]!);

    expect(await screen.findByText(/From unknown address/)).toBeInTheDocument();
  });

  it("says when the details cannot be loaded, and can try again", async () => {
    let attempts = 0;
    const details = ok({ log: { ...updated, before: null, after: { title: "New" } } });
    const { user } = view({ [`GET ${BASE}/a1`]: () => (++attempts === 1 ? fail(500, "INTERNAL", "Details are unavailable") : details) });
    await loaded();
    await user.click(screen.getAllByRole("button", { name: "Show details" })[0]!);
    expect(await screen.findByText("Details are unavailable")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await screen.findByText(/"title": "New"/)).toBeInTheDocument();
    expect(screen.queryByText("Details are unavailable")).not.toBeInTheDocument();
  });

  it("sorts the loaded rows", async () => {
    const { user } = view();
    await loaded();
    await user.click(screen.getByRole("button", { name: "Action" }));
    expect(columnText(2)).toEqual(["auth.login_failed", "entry.updated"]);
  });
});
