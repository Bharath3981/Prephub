import { screen, waitFor } from "@testing-library/react";
import { makeAuthUser } from "@/test/factories";
import { fail, fakeApi, ok, type Routes } from "@/test/fake-api";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import { AuthProvider, fetchSession, useAuth } from "./auth-context";

const signedIn = ok({ user: makeAuthUser({ name: "Asha", permissions: ["tag.view"] }) });
const signedOut: Routes = {
  "GET /api/v1/auth/me": fail(401, "UNAUTHORIZED", "Not signed in"),
  "POST /api/v1/auth/refresh": fail(401, "UNAUTHORIZED", "No session"),
};

function Probe() {
  const { user, isLoading, can, logout } = useAuth();
  if (isLoading) return <p>Loading</p>;
  return (
    <>
      <p>{user ? user.name : "Guest"}</p>
      <p>view: {String(can("tag.view"))}, manage: {String(can("tag.manage"))}</p>
      <button onClick={() => void logout().catch(() => undefined)}>Log out</button>
    </>
  );
}
const view = () => renderWithProviders(<AuthProvider><Probe /></AuthProvider>);

describe("AuthProvider", () => {
  it("knows who is signed in and what they may do", async () => {
    fakeApi({ "GET /api/v1/auth/me": signedIn });
    view();

    expect(await screen.findByText("Asha")).toBeInTheDocument();
    expect(screen.getByText("view: true, manage: false")).toBeInTheDocument();
  });

  it("treats a 401 as signed out, with no permissions", async () => {
    fakeApi(signedOut);
    view();

    expect(await screen.findByText("Guest")).toBeInTheDocument();
    expect(screen.getByText("view: false, manage: false")).toBeInTheDocument();
  });

  it("does not treat a server error as signed out", async () => {
    fakeApi({ "GET /api/v1/auth/me": fail(500, "INTERNAL", "Broken") });
    await expect(fetchSession()).rejects.toMatchObject({ status: 500 });
  });

  it.each([
    ["works", ok({})],
    ["fails", fail(500, "INTERNAL", "Broken")],
  ])("logout clears cached data and goes to the login page when the request %s", async (_name, reply) => {
    const api = fakeApi({ "GET /api/v1/auth/me": signedIn, "POST /api/v1/auth/logout": reply });
    const { user, queryClient } = view();
    queryClient.setQueryData(["users"], ["secret"]);

    await user.click(await screen.findByRole("button", { name: "Log out" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login"));
    expect(api.callsTo("POST /api/v1/auth/logout")).toHaveLength(1);
    expect(queryClient.getQueryData(["users"])).toBeUndefined();
  });

  it("refuses to be used without the provider", () => {
    jest.spyOn(console, "error").mockImplementation(() => {}); // React logs the thrown error
    expect(() => renderWithProviders(<Probe />)).toThrow("useAuth must be used inside <AuthProvider>");
  });
});
