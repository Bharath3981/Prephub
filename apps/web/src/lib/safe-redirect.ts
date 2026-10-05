/**
 * "After login, go back to ?next=...". That value comes from the URL, so anyone can craft a link
 * with ?next=https://evil.example. Only accept a path on THIS site: it must start with a single "/".
 * ("//evil.example" and "/\evil.example" are treated by browsers as other hosts, so they are refused.)
 */
export const safeNext = (value: string | null | undefined, fallback = "/admin"): string =>
  value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : fallback;
