// A request body comes from outside, so a field may be missing or have the wrong type.
// This turns anything into a string ("" when it is not one), so the rest of the code works with plain strings.
export const asText = (value: unknown): string => (typeof value === "string" ? value : "");
