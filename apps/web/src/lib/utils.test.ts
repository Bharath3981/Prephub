import { cn, formatDate, formatDateTime, titleCase } from "./utils";

describe("utils", () => {
  it("joins class names and skips empty ones", () => {
    expect(cn("a", false, undefined, null, "", "b")).toBe("a b");
  });

  it("formats dates for people", () => {
    expect(formatDate("2026-03-05T12:00:00Z")).toBe("5 Mar 2026");
    expect(formatDateTime("2026-03-05T12:00:00Z")).toMatch(/^5 Mar 2026, \d{2}:\d{2}$/);
  });

  it("makes a label from a kind", () => {
    expect(titleCase("QUESTION")).toBe("Question");
  });
});
