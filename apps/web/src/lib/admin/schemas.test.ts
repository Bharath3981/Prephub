import { categorySchema, entrySchema, moveId, sectionSchema } from "./schemas";

/** The error messages of a failed parse, by field name. */
const errors = (result: { success: boolean; error?: { issues: { path: (string | number)[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));

const category = { name: "JavaScript", slug: "javascript", description: "", status: "DRAFT", visibility: "PUBLIC" };

describe("categorySchema", () => {
  it("accepts a valid category and tidies the text", () => {
    const result = categorySchema.parse({ ...category, name: "  JavaScript  ", slug: " JavaScript " });
    expect(result).toMatchObject({ name: "JavaScript", slug: "javascript" });
  });

  it("needs a name", () => {
    expect(errors(categorySchema.safeParse({ ...category, name: "   " }))).toEqual({ name: "Enter a name" });
  });

  it.each(["a", "has space", "double--hyphen", "-leading", "trailing-", "under_score", "x".repeat(65)])(
    "refuses the slug %j",
    (slug) => {
      expect(errors(categorySchema.safeParse({ ...category, slug }))).toHaveProperty("slug");
    },
  );

  it("limits the description to 500 characters", () => {
    expect(errors(categorySchema.safeParse({ ...category, description: "x".repeat(501) }))).toEqual({
      description: "At most 500 characters",
    });
  });

  it("does not allow a published category with draft visibility", () => {
    const result = categorySchema.safeParse({ ...category, status: "PUBLISHED", visibility: "DRAFT" });
    expect(errors(result)).toEqual({ visibility: "A published category needs a visibility other than Draft" });
    expect(categorySchema.safeParse({ ...category, status: "DRAFT", visibility: "DRAFT" }).success).toBe(true);
  });
});

describe("sectionSchema", () => {
  const section = { name: "Basics", slug: "basics", description: "", kind: "CONCEPT", status: "DRAFT" };

  it("accepts a valid section", () => {
    expect(sectionSchema.safeParse(section).success).toBe(true);
  });

  it("refuses an unknown kind and an empty name", () => {
    expect(errors(sectionSchema.safeParse({ ...section, kind: "VIDEO", name: "" }))).toMatchObject({
      kind: expect.any(String),
      name: "Enter a name",
    });
  });
});

describe("entrySchema", () => {
  const entry = {
    title: "Closures", slug: "closures", summary: "", body: "Text", difficulty: "", tags: [], followUps: "",
    readingMinutes: "", scenario: "", language: "", group: "",
  };

  it("accepts a minimal entry", () => {
    expect(entrySchema.safeParse(entry).success).toBe(true);
  });

  it("needs a title and a body", () => {
    expect(errors(entrySchema.safeParse({ ...entry, title: "", body: "" }))).toEqual({
      title: "Enter a title",
      body: "Write something",
    });
  });

  it.each(["", "1", "120"])("accepts the reading time %j", (readingMinutes) => {
    expect(entrySchema.safeParse({ ...entry, readingMinutes }).success).toBe(true);
  });

  it.each(["0", "121", "2.5", "-1", "ten"])("refuses the reading time %j", (readingMinutes) => {
    expect(errors(entrySchema.safeParse({ ...entry, readingMinutes }))).toEqual({
      readingMinutes: "A whole number from 1 to 120",
    });
  });

  it("limits tags, body, summary and group", () => {
    const result = entrySchema.safeParse({
      ...entry,
      tags: Array.from({ length: 11 }, (_, i) => `t${i}`),
      body: "x".repeat(50_001),
      summary: "x".repeat(301),
      group: "x".repeat(61),
    });
    expect(Object.keys(errors(result)).sort()).toEqual(["body", "group", "summary", "tags"]);
  });
});

describe("moveId", () => {
  const ids = ["a", "b", "c"];

  it("swaps an item with its neighbour without changing the original list", () => {
    expect(moveId(ids, 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveId(ids, 1, 1)).toEqual(["a", "c", "b"]);
    expect(ids).toEqual(["a", "b", "c"]);
  });

  it("does nothing at either end", () => {
    expect(moveId(ids, 0, -1)).toBe(ids);
    expect(moveId(ids, 2, 1)).toBe(ids);
  });
});
