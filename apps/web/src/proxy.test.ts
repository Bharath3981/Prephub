/** @jest-environment node */
import { NextRequest } from "next/server";
import { config, proxy } from "./proxy";

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost:3000${path}`, cookie ? { headers: { cookie } } : undefined);

describe("proxy", () => {
  it("runs for admin pages only", () => {
    expect(config.matcher).toEqual(["/admin/:path*"]);
  });

  it("redirects a visitor without a session cookie to login, remembering the page", () => {
    const response = proxy(request("/admin/users?page=2"));

    expect(response.status).toBe(307);
    const target = new URL(response.headers.get("location")!);
    expect(target.pathname).toBe("/login");
    expect([...target.searchParams]).toEqual([["next", "/admin/users?page=2"]]);
  });

  it("lets a visitor with the cookie through, without caching or indexing", () => {
    const response = proxy(request("/admin", "access_token=anything"));

    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, nofollow");
  });
});
