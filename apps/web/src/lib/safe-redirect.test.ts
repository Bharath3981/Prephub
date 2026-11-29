import { safeNext } from "./safe-redirect";

describe("safeNext: where to go after login", () => {
  it.each(["/", "/admin", "/admin/users?page=2", "/javascript/closures#top"])("keeps a path on this site: %s", (path) => {
    expect(safeNext(path)).toBe(path);
  });

  it.each([
    ["another site", "https://evil.example"],
    ["a protocol-relative address", "//evil.example"],
    ["a backslash trick", "/\\evil.example"],
    ["a script address", "javascript:alert(1)"],
    ["a relative path", "admin"],
    ["an empty value", ""],
    ["null", null],
    ["undefined", undefined],
  ])("refuses %s", (_name, value) => {
    expect(safeNext(value)).toBe("/admin");
  });

  it("uses the fallback it is given", () => {
    expect(safeNext("https://evil.example", "/home")).toBe("/home");
  });

  // Browsers remove tabs and line breaks from an address, so "/<tab>/evil.example" becomes "//evil.example".
  it.each([
    ["a hidden tab", "/\t/evil.example"],
    ["a hidden line break", "/\n/evil.example"],
    ["a hidden carriage return", "/\r/evil.example"],
    ["a tab before a backslash", "/\t\\evil.example"],
    ["a dot segment", "/.//evil.example"],
    ["an encoded dot segment", "/%2e%2e//evil.example"],
  ])("refuses another site disguised with %s", (_name, value) => {
    expect(safeNext(value)).toBe("/admin");
  });

  it("refuses an address that cannot be read, without crashing", () => {
    expect(safeNext("//[")).toBe("/admin");
    expect(safeNext("/\t/[")).toBe("/admin");
  });
});
