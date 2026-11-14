import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getCurrentUser } from "@/lib/auth";
import { safeNext } from "@/lib/session-cookie";

// /login. Reading the cookie and the URL happens at request time, so it sits inside <Suspense>.
export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>Log in</h1>
      <Suspense fallback={<p>Loading...</p>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function LoginContent({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  const target = safeNext(next); // only a path inside this site is allowed

  if (await getCurrentUser()) redirect(target); // already logged in: nothing to do here

  return <LoginForm next={target} />;
}
