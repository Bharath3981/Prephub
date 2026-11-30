import { act, screen, waitFor } from "@testing-library/react";
import { makeAuthUser } from "@/test/factories";
import { fail, fakeApi, ok } from "@/test/fake-api";
import { router } from "@/test/navigation";
import { renderWithProviders } from "@/test/render";
import { SessionGate } from "./session-gate";

const view = () => renderWithProviders(<SessionGate next="/admin/users"><p>The login form</p></SessionGate>);

describe("SessionGate", () => {
  it("sends a signed-in visitor straight on", async () => {
    fakeApi({ "GET /api/v1/auth/me": ok({ user: makeAuthUser() }) });
    view();

    expect(screen.getByText("Checking your session…")).toBeInTheDocument();
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/admin/users"));
    expect(screen.queryByText("The login form")).not.toBeInTheDocument();
  });

  it("shows the form to a signed-out visitor", async () => {
    fakeApi({
      "GET /api/v1/auth/me": fail(401, "UNAUTHORIZED", "x"),
      "POST /api/v1/auth/refresh": fail(401, "UNAUTHORIZED", "x"),
    });
    view();

    expect(await screen.findByText("The login form")).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("shows the form when the API is broken", async () => {
    fakeApi({ "GET /api/v1/auth/me": fail(500, "INTERNAL", "x") });
    view();
    expect(await screen.findByText("The login form")).toBeInTheDocument();
  });

  it("stops waiting for a slow API after 4 seconds", () => {
    jest.useFakeTimers();
    try {
      jest.spyOn(globalThis, "fetch").mockReturnValue(new Promise<Response>(() => {}));
      view();

      act(() => jest.advanceTimersByTime(3999));
      expect(screen.queryByText("The login form")).not.toBeInTheDocument();
      act(() => jest.advanceTimersByTime(1));
      expect(screen.getByText("The login form")).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });
});
