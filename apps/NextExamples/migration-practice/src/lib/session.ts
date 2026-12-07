// PRACTICE LOGIN ONLY. The cookie holds the plain user name, so anyone can forge it.
// It exists so you can practise moving cookie reading, redirects and the proxy. Never copy this into a real app.
export const SESSION_COOKIE = "demo_user";
export const USERS = ["asha", "ravi"];

export const sessionCookie = (user: string) =>
  `${SESSION_COOKIE}=${encodeURIComponent(user)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`;

export const clearedCookie = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

// Only same-site paths, so ?next= cannot send the visitor to another website.
export const safeNext = (value: unknown) =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/account";
