"use server"; // every function in this file runs on the SERVER, even when the browser calls it

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { getDummyHash, verifyPassword } from "@/lib/password";
import { safeNext } from "@/lib/session-cookie";
import { clearFailedLogins, findUserForLogin, isLockedOut, recordFailedLogin, updateUserName } from "@/lib/users";

// A Server Action is a public endpoint: anyone can send a request to it, so each one checks its input itself.

// On a failed login the e-mail is sent back, so the form can show it again (React empties a form after its action finishes).
export type LoginState = { error: string; email: string } | null;

// The same words for "no such e-mail" and "wrong password": the message must not tell an attacker which e-mails have accounts.
const INVALID_LOGIN = "Invalid e-mail or password.";

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  // The sizes are limited, so nobody can make the server hash a huge text.
  if (!email || !password || email.length > 254 || password.length > 200) return { error: INVALID_LOGIN, email };

  if (await isLockedOut(email)) return { error: "Too many failed attempts. Try again in 15 minutes.", email };

  const user = await findUserForLogin(email);
  // The password is checked even when the e-mail does not exist (against a dummy hash), so both cases take the same time.
  const matches = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !user.passwordHash || !matches) {
    await recordFailedLogin(email);
    return { error: INVALID_LOGIN, email };
  }

  await clearFailedLogins(email);
  await createSession(user.id); // a NEW token for every login (the old one is never reused)
  redirect(next); // redirect() works by throwing, so it is the last line and is not inside a try/catch
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export type ProfileState = { ok: true } | { error: string } | null;

// The private action. Notice what it does NOT accept: a user id. Who is calling comes from the session, never from the browser,
// so a logged-in user cannot change somebody else's profile by sending a different id.
export async function updateProfileAction(_previous: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser("/account"); // 1. who is calling? (not logged in: sent to the login page)

  const name = String(formData.get("name") ?? "").trim(); // 2. check the input
  if (name.length < 1 || name.length > 100) return { error: "The name must be 1 to 100 characters." };

  await updateUserName(user.id, name); // 3. change only the caller's own row
  refresh(); // the page shows the new name
  return { ok: true };
}
