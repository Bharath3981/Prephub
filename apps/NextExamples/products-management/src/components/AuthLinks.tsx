import Link from "next/link";
import { logoutAction } from "@/app/auth-actions";
import { getCurrentUser } from "@/lib/auth";

// The login part of the banner. It reads the session cookie, so it exists only while a request is being handled.
// The Banner wraps it in <Suspense>: the rest of the banner (and every page) stays prebuilt, and only this part streams in.
export async function AuthLinks() {
  const user = await getCurrentUser();

  if (!user) {
    return <Link href="/login">Log in</Link>;
  }

  return (
    <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <Link href="/account">{user.name}</Link>
      {/* The logout is a Server Action in a form: a POST request, so a link on another site cannot log the user out. */}
      <form action={logoutAction}>
        <button type="submit">Log out</button>
      </form>
    </span>
  );
}
