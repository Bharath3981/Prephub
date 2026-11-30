import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["What is a closure?", "what-is-a-closure"],
    ["  Node.js & Express  ", "node-js-express"],
    ["Café déjà vu", "cafe-deja-vu"],
    ["---", ""],
  ])("turns %j into %j", (text, slug) => {
    expect(slugify(text)).toBe(slug);
  });

  it("cuts to the maximum length without leaving a hyphen at the end", () => {
    expect(slugify("abcd efgh", 5)).toBe("abcd");
  });
});
