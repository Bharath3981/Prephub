import { screen, waitFor, within } from "@testing-library/react";
import { ALL_NAV_PERMISSIONS } from "@/test/permissions";
import { makeAuthUser } from "@/test/factories";
import { fail, fakeApi, ok } from "@/test/fake-api";
import { location, router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import { AdminShell } from "./admin-shell";

function shell(permissions: string[]) {
  const api = fakeApi({
    "GET /api/v1/auth/me": ok({ user: makeAuthUser({ permissions, role: "VIEWER" }) }),
    "POST /api/v1/auth/logout": ok({}),
  });
  return { api, ...renderWithProviders(<AdminShell><p>Page body</p></AdminShell>) };
}
const menuLinks = async () =>
  within(await screen.findByRole("navigation", { name: "Admin" })).getAllByRole("link").map((l) => l.textContent);

describe("AdminShell", () => {
  it("sends a signed-out visitor to the login page and back again afterwards", async () => {
    location.pathname = "/admin/users";
    fakeApi({
      "GET /api/v1/auth/me": fail(401, "UNAUTHORIZED", "x"),
      "POST /api/v1/auth/refresh": fail(401, "UNAUTHORIZED", "x"),
    });
    renderWithProviders(<AdminShell><p>Page body</p></AdminShell>);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login?next=%2Fadmin%2Fusers"));
    expect(screen.queryByText("Page body")).not.toBeInTheDocument();
  });

  it("refuses a signed-in user without admin.access, and offers logout", async () => {
    const { api, user } = shell(["tag.view"]);

    expect(await screen.findByRole("heading", { name: "No access" })).toBeInTheDocument();
    expect(screen.getByText(/staff@example.test/)).toHaveTextContent("VIEWER");
    expect(screen.queryByText("Page body")).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Log out" }));
    await waitFor(() => expect(api.callsTo("POST /api/v1/auth/logout")).toHaveLength(1));
  });

  it("shows only the Dashboard link to someone with no other permission", async () => {
    shell(["admin.access"]);

    expect(await menuLinks()).toEqual(["Dashboard"]);
    expect(screen.getByText("Page body")).toBeInTheDocument();
    expect(screen.queryByText("People")).not.toBeInTheDocument(); // an empty group has no heading
  });

  it("shows every link to someone with every permission", async () => {
    shell(ALL_NAV_PERMISSIONS);
    expect(await menuLinks()).toEqual(["Dashboard", "Content", "Tags", "Users", "Roles", "Settings", "Audit log", "Jobs"]);
  });

  it.each([
    [["admin.access", "category.view"], ["Dashboard", "Content"]],
    [["admin.access", "entry.view"], ["Dashboard", "Content"]],
    [["admin.access", "user.view"], ["Dashboard", "Users"]],
    [["admin.access", "user.manage"], ["Dashboard", "Users", "Roles"]],
    [["admin.access", "audit.view"], ["Dashboard", "Audit log"]],
  ])("with %j shows %j", async (permissions, links) => {
    shell(permissions);
    expect(await menuLinks()).toEqual(links);
  });

  it("marks the current page in the menu", async () => {
    location.pathname = "/admin/tags";
    shell(ALL_NAV_PERMISSIONS);

    expect(await screen.findByRole("link", { name: "Tags" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
  });

  it("opens and closes the menu on small screens", async () => {
    const { user } = shell(["admin.access"]);
    const toggle = await screen.findByRole("button", { name: "Toggle menu" });

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("navigation", { name: "Admin" })).toHaveLength(2);

    await user.click(toggle);
    expect(screen.getAllByRole("navigation", { name: "Admin" })).toHaveLength(1);
  });

  it("logs out from the header", async () => {
    const { user } = shell(["admin.access"]);
    await user.click(await screen.findByRole("button", { name: "Log out" }));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login"));
  });
});
