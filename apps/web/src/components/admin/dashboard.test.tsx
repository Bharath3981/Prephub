import { screen } from "@testing-library/react";
import { renderWithApp } from "@/test/render";
import { Dashboard } from "./dashboard";

describe("Dashboard", () => {
  it("greets the user and shows their role and permissions", async () => {
    renderWithApp(<Dashboard />, { permissions: ["admin.access", "tag.view"], me: { name: "Asha", role: "EDITOR" } });

    expect(await screen.findByRole("heading", { name: "Welcome, Asha" })).toBeInTheDocument();
    expect(screen.getByText("You are signed in as EDITOR.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your permissions (2)" })).toBeInTheDocument();
    expect(screen.getByText("tag.view")).toBeInTheDocument();
  });

  it("offers shortcuts only to pages the user may open", async () => {
    renderWithApp(<Dashboard />, { permissions: ["admin.access", "tag.view"] });

    expect(await screen.findByRole("link", { name: /Tags/ })).toHaveAttribute("href", "/admin/tags");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
