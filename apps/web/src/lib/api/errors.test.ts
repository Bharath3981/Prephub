import { ApiRequestError, errorFromResponse } from "./errors";

describe("errorFromResponse", () => {
  it("reads the API error envelope", async () => {
    const res = Response.json(
      { error: { code: "CONFLICT", message: "Taken", requestId: "r1", details: [{ path: "body.slug", message: "used" }] } },
      { status: 409 },
    );
    const err = await errorFromResponse(res);

    expect(err).toMatchObject({ status: 409, code: "CONFLICT", message: "Taken", requestId: "r1" });
    expect(err.fieldErrors).toEqual({ "body.slug": "used" });
  });

  it("copes with a body that is not JSON, such as a proxy error page", async () => {
    const err = await errorFromResponse(new Response("<html>Bad gateway</html>", { status: 502, statusText: "Bad Gateway" }));
    expect(err).toMatchObject({ status: 502, code: "UNKNOWN", message: "Bad Gateway" });
  });

  it("copes with JSON that has no error object", async () => {
    const err = await errorFromResponse(Response.json({}, { status: 500, statusText: "Server Error" }));
    expect(err).toMatchObject({ code: "UNKNOWN", message: "Server Error" });
  });

  it("has no field errors when the details are not a list", () => {
    expect(new ApiRequestError(422, "X", "x", "text").fieldErrors).toEqual({});
    expect(new ApiRequestError(422, "X", "x", [{ path: "a" }]).fieldErrors).toEqual({});
  });
});
