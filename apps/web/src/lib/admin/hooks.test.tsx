import { act, renderHook, screen, waitFor } from "@testing-library/react";
import { revalidatePublicSite } from "@/app/actions";
import { ApiRequestError } from "@/lib/api/errors";
import { appProviders, testQueryClient } from "@/test/render";
import { errorMessage, useAdminMutation } from "./hooks";

type Options = Parameters<typeof useAdminMutation<string, string>>[0];

function setup(options: Options) {
  const queryClient = testQueryClient();
  const invalidate = jest.spyOn(queryClient, "invalidateQueries");
  const { result } = renderHook(() => useAdminMutation(options), { wrapper: appProviders(queryClient) });
  const run = (value = "x") => act(() => result.current.mutateAsync(value).catch(() => undefined));
  return { run, invalidate };
}
const works = async (v: string) => `saved ${v}`;
const refused = async (): Promise<string> => {
  throw new ApiRequestError(409, "CONFLICT", "That name is taken");
};

describe("useAdminMutation", () => {
  it("refetches the given lists and reports success", async () => {
    const onSuccess = jest.fn();
    const { run, invalidate } = setup({ mutationFn: works, invalidate: [["tags"], ["tags-admin"]], successMessage: "Tag saved", onSuccess });

    await run("t1");

    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["tags"] });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["tags-admin"] });
    expect(await screen.findByText("Tag saved")).toBeInTheDocument();
    expect(onSuccess).toHaveBeenCalledWith("saved t1", "t1");
    expect(revalidatePublicSite).not.toHaveBeenCalled();
  });

  it("builds the message from the result", async () => {
    const { run } = setup({ mutationFn: works, successMessage: (r) => `Done: ${r}` });
    await run("t2");
    expect(await screen.findByText("Done: saved t2")).toBeInTheDocument();
  });

  it("purges the public site when asked", async () => {
    const { run } = setup({ mutationFn: works, revalidatePublic: true });
    await run();
    expect(revalidatePublicSite).toHaveBeenCalledTimes(1);
  });

  it("still succeeds when purging the public site fails", async () => {
    jest.mocked(revalidatePublicSite).mockRejectedValueOnce(new Error("Not allowed"));
    const onSuccess = jest.fn();
    const { run } = setup({ mutationFn: works, revalidatePublic: true, successMessage: "Saved", onSuccess });

    await run();

    expect(await screen.findByText("Saved")).toBeInTheDocument();
    expect(onSuccess).toHaveBeenCalled();
  });

  it("shows the API's message when the action is refused, and changes nothing", async () => {
    const { run, invalidate } = setup({ mutationFn: refused, invalidate: [["tags"]], successMessage: "Saved" });

    await run();

    expect(await screen.findByText("That name is taken")).toBeInTheDocument();
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("lets a form handle the error itself, without a toast", async () => {
    const onError = jest.fn();
    const { run } = setup({ mutationFn: refused, onError });

    await run();

    await waitFor(() => expect(onError).toHaveBeenCalled());
    expect(screen.queryByText("That name is taken")).not.toBeInTheDocument();
  });
});

describe("errorMessage", () => {
  it("shows API messages and hides everything else", () => {
    expect(errorMessage(new ApiRequestError(404, "NOT_FOUND", "Tag not found"))).toBe("Tag not found");
    expect(errorMessage(new Error("database password wrong"))).toBe("Something went wrong. Please try again.");
  });
});
