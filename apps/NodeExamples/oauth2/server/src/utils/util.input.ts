// Reading values that arrive from outside (a query string or a cookie).
// Express can give a value as text, a list (?a=1&a=2), an object (?a[b]=1) or nothing, so the type is `unknown`.

// A value must be ONE piece of text, not missing, not empty, and not absurdly long. Otherwise null.
export const readText = (source: Record<string, unknown>, name: string, maxLength: number): string | null => {
  const value = source[name];
  return typeof value === "string" && value.length > 0 && value.length <= maxLength ? value : null;
};
