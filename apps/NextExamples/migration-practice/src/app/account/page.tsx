import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { PageHeader } from "@/components/ui";
import { SESSION_COOKIE } from "@/lib/session";

export const metadata: Metadata = { title: "Account" };

// Reading cookies() makes this page render on every request (it replaces getServerSideProps).
export default async function Account() {
  const user = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!user) redirect("/login?next=/account");

  return (
    <div className="card max-w-md">
      <PageHeader title="Account" badge="Protected">Logged in as {user}</PageHeader>
      <form action={logoutAction}>
        <button className="btn-secondary">Log out</button>
      </form>
    </div>
  );
}
