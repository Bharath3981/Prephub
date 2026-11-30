import { screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import type { SettingM } from "@/lib/admin/types";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { SettingsPage } from "./settings-page";

const BASE = "/api/v1/management/settings";
const MANAGE = ["settings.view", "settings.manage"];

const setting = (key: string, value: unknown, extra: Partial<SettingM> = {}): SettingM => ({
  key, value, default: value, description: "", public: true, isDefault: true, updatedAt: null, ...extra,
});
const settings = (changes: Record<string, Partial<SettingM>> = {}) =>
  ok({
    settings: [
      setting("site.name", "PrepHub"),
      setting("site.tagline", "Prepare well"),
      setting("site.contactEmail", ""),
      setting("home.featuredCategories", 6),
      setting("site.announcement", { enabled: false, message: "", level: "info" }),
      setting("admin.internalNote", "", { public: false }),
    ].map((s) => ({ ...s, ...changes[s.key] })),
  });

const view = (routes: Routes = {}, permissions = MANAGE) =>
  renderWithApp(<SettingsPage />, { permissions, routes: { [`GET ${BASE}`]: settings(), [`PATCH ${BASE}`]: ok({}), ...routes } });
const field = (name: string) => screen.getByLabelText(name);
const loaded = () => waitFor(() => expect(field("Site name")).toHaveValue("PrepHub"));
const save = () => screen.getByRole("button", { name: "Save changes" });

describe("SettingsPage: reading", () => {
  it("refuses a user without settings.view", async () => {
    const { api } = view({}, ["audit.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(0);
  });

  it("fills the form and marks private settings", async () => {
    view();
    await loaded();
    expect(field("Tagline")).toHaveValue("Prepare well");
    expect(field("Categories on the home page")).toHaveValue("6");
    expect(screen.getByRole("checkbox", { name: "Show the banner" })).not.toBeChecked();
    expect(screen.getByText("Private")).toBeInTheDocument();
    expect(screen.queryByText("Changed")).not.toBeInTheDocument();
  });

  it("is read only with settings.view alone", async () => {
    view({ [`GET ${BASE}`]: settings({ "site.name": { isDefault: false } }) }, ["settings.view"]);
    await loaded();
    expect(field("Site name")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Save changes" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset to default" })).not.toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [`GET ${BASE}`]: fail(500, "INTERNAL", "Settings are unavailable") });
    expect(await screen.findByText("Settings are unavailable")).toBeInTheDocument();
  });
});

describe("SettingsPage: saving", () => {
  it("enables Save only after a change and sends just what changed", async () => {
    const { api, user } = view();
    await loaded();
    expect(save()).toBeDisabled();

    await user.clear(field("Categories on the home page"));
    await user.type(field("Categories on the home page"), "8");
    await user.type(field("Contact email"), "help@example.test");
    await user.click(save());

    expect(await screen.findByText("Settings saved")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}`)[0]?.body).toEqual({
      values: { "home.featuredCategories": 8, "site.contactEmail": "help@example.test" },
    });
    expect(api.callsTo(`GET ${BASE}`)).toHaveLength(2);
    expect(revalidatePublicSite).toHaveBeenCalled();
  });

  it("sends the banner as one setting", async () => {
    const { api, user } = view();
    await loaded();
    expect(field("Message")).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: "Show the banner" }));
    await user.type(field("Message"), "Maintenance tonight");
    await user.click(screen.getByRole("combobox", { name: "Style" }));
    await user.click(await screen.findByRole("option", { name: "Warning" }));
    await user.click(save());

    await screen.findByText("Settings saved");
    expect(api.callsTo(`PATCH ${BASE}`)[0]?.body).toEqual({
      values: { "site.announcement": { enabled: true, message: "Maintenance tonight", level: "warning" } },
    });
  });

  it("sends nothing when the text ends up the same", async () => {
    const { api, user } = view();
    await loaded();
    await user.type(field("Tagline"), "  "); // only spaces, which are trimmed away
    await user.click(save());

    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(api.callsTo(`PATCH ${BASE}`)).toHaveLength(0);
  });

  it.each([
    ["Site name", "", "Enter a name"],
    ["Contact email", "nope", "Enter a valid email"],
    ["Categories on the home page", "25", "A whole number from 1 to 24"],
    ["Categories on the home page", "0", "A whole number from 1 to 24"],
    ["Tagline", "x".repeat(161), "At most 160 characters"],
  ])("checks %s = %j", async (name, value, message) => {
    const { api, user } = view();
    await loaded();
    await user.clear(field(name));
    if (value) await user.type(field(name), value);
    await user.click(save());

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}`)).toHaveLength(0);
  });

  it("needs a message to show the banner", async () => {
    const { api, user } = view();
    await loaded();
    await user.click(screen.getByRole("checkbox", { name: "Show the banner" }));
    await user.click(save());

    expect(await screen.findByText("Write the message to show")).toBeInTheDocument();
    expect(api.callsTo(`PATCH ${BASE}`)).toHaveLength(0);
  });

  it("resets one setting to its default by sending null", async () => {
    const { api, user } = view({ [`GET ${BASE}`]: settings({ "site.name": { isDefault: false } }) });
    await loaded();
    expect(screen.getByText("Changed")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset to default" }));

    await screen.findByText("Settings saved");
    expect(api.callsTo(`PATCH ${BASE}`)[0]?.body).toEqual({ values: { "site.name": null } });
  });

  it("shows why saving failed and keeps the change", async () => {
    const { user } = view({ [`PATCH ${BASE}`]: fail(403, "FORBIDDEN", "You cannot change settings") });
    await loaded();
    await user.type(field("Site name"), " 2");
    await user.click(save());

    expect(await screen.findByRole("alert")).toHaveTextContent("You cannot change settings");
    expect(field("Site name")).toHaveValue("PrepHub 2");
  });
});
