/** A stand-in for our own address. Only the question "does the value stay on this site?" matters. */
const SITE = "http://site.invalid";

/**
 * "After login, go back to ?next=...". That value comes from the URL, so anyone can craft a link
 * with ?next=https://evil.example. Only accept a path on THIS site.
 *
 * Do not judge the text by how it looks: browsers rewrite it first ("\" becomes "/", tabs and line breaks
 * disappear, "/./" is collapsed), so "/<tab>/evil.example" is really "//evil.example", another host. Instead,
 * resolve it the way a browser does and check the result: same site, and a path that does not start with "//".
 */
export const safeNext = (value: string | null | undefined, fallback = "/admin"): string => {
  if (!value?.startsWith("/")) return fallback;
  try {
    const url = new URL(value, SITE);
    return url.origin === SITE && !url.pathname.startsWith("//") ? value : fallback;
  } catch {
    return fallback; // not a readable address, for example "//["
  }
};
