/** @jest-environment node */
// A Server Action is a public HTTP endpoint, so its own permission check is what is tested here.
import { revalidateTag } from "next/cache";
import { serverFetch } from "@/lib/api/server";
import { revalidatePublicSite } from "./actions";

jest.unmock("@/app/actions"); // jest.setup.ts fakes it for screens; here we want the real one
jest.mock("next/cache", () => ({ revalidateTag: jest.fn() }));
jest.mock("next/headers", () => ({ cookies: async () => ({ toString: (): string => "access_token=test" }) }));
jest.mock("@/lib/api/server", () => ({ serverFetch: jest.fn() }));

const callerHas = (permissions: string[]) =>
  jest.mocked(serverFetch).mockResolvedValue({ success: true, data: { user: { permissions } } });

describe("revalidatePublicSite", () => {
  it("asks the API who the caller is, with the caller's own cookies", async () => {
    callerHas(["entry.edit"]);
    await revalidatePublicSite();
    expect(serverFetch).toHaveBeenCalledWith("/api/v1/auth/me", { cookie: "access_token=test" });
  });

  it.each(["entry.edit", "category.create", "tag.manage", "settings.manage"])("expires the public pages for %s", async (permission) => {
    callerHas(["admin.access", permission]);

    await revalidatePublicSite();

    expect(revalidateTag).toHaveBeenCalledWith("content", { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledWith("settings", { expire: 0 });
  });

  it.each([[[]], [["admin.access"]], [["admin.access", "entry.view", "tag.view"]]])(
    "refuses a caller who can change nothing: %j",
    async (permissions) => {
      callerHas(permissions);

      await expect(revalidatePublicSite()).rejects.toThrow("Not allowed");
      expect(revalidateTag).not.toHaveBeenCalled();
    },
  );

  it("refuses a signed-out caller", async () => {
    jest.mocked(serverFetch).mockRejectedValue(new Error("401"));
    await expect(revalidatePublicSite()).rejects.toThrow("401");
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
