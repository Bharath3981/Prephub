import { ApiRequestError } from "./api/errors";
import { applyApiError } from "./forms";

const invalid = (details: unknown) => new ApiRequestError(422, "VALIDATION", "Validation failed", details);

describe("applyApiError", () => {
  it("puts field errors next to their fields", () => {
    const setError = jest.fn();
    const message = applyApiError(invalid([{ path: "body.slug", message: "already used" }]), setError, ["slug"]);

    expect(setError).toHaveBeenCalledWith("slug", { type: "server", message: "already used" });
    expect(message).toBeNull();
  });

  it("returns problems that match no field, so the form can show them", () => {
    const setError = jest.fn();
    const err = invalid([{ path: "body.other", message: "first" }, { path: "id", message: "second" }]);

    expect(applyApiError(err, setError, ["slug"])).toBe("first second");
    expect(setError).not.toHaveBeenCalled();
  });

  it("returns the message of any other API error", () => {
    const err = new ApiRequestError(409, "CONFLICT", "That slug is taken");
    expect(applyApiError(err, jest.fn(), ["slug"])).toBe("That slug is taken");
  });

  it("hides the details of an unexpected error", () => {
    expect(applyApiError(new Error("boom"), jest.fn(), [])).toBe("Something went wrong. Please try again.");
  });
});
