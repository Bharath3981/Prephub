import { screen } from "@testing-library/react";
import { renderWithApp } from "@/test/render";
import { RequirePermission } from "./require-permission";

const page = <h1>Secret page</h1>;
const refused = { name: "You do not have access to this page" };

describe("RequirePermission", () => {
  it("shows the page to a user who has the permission", async () => {
    renderWithApp(<RequirePermission permission="user.manage">{page}</RequirePermission>, {
      permissions: ["user.manage"],
    });

    expect(await screen.findByRole("heading", { name: "Secret page" })).toBeInTheDocument();
  });

  it("refuses a user who only has a different permission", async () => {
    renderWithApp(<RequirePermission permission="user.manage">{page}</RequirePermission>, {
      permissions: ["user.view"],
    });

    expect(await screen.findByRole("heading", refused)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Secret page" })).not.toBeInTheDocument();
  });

  it("with anyOf, one of the permissions is enough", async () => {
    renderWithApp(<RequirePermission anyOf={["user.manage", "user.view"]}>{page}</RequirePermission>, {
      permissions: ["user.view"],
    });

    expect(await screen.findByRole("heading", { name: "Secret page" })).toBeInTheDocument();
  });

  it("with anyOf, refuses a user who has none of them", async () => {
    renderWithApp(<RequirePermission anyOf={["user.manage", "user.view"]}>{page}</RequirePermission>, {
      permissions: ["admin.access"],
    });

    expect(await screen.findByRole("heading", refused)).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Secret page" })).not.toBeInTheDocument();
  });

  it("shows a page that asks for no permission", async () => {
    renderWithApp(<RequirePermission>{page}</RequirePermission>);

    expect(await screen.findByRole("heading", { name: "Secret page" })).toBeInTheDocument();
  });
});
