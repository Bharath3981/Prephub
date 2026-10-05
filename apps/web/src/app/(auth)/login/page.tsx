import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { SessionGate } from "@/components/auth/session-gate";
import { safeNext } from "@/lib/safe-redirect";
import { first, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const next = safeNext(first(sp.next)); // never trust ?next= blindly
  return (
    <SessionGate next={next}>
      <LoginForm next={next} notice={first(sp.reset) ? "Your password was saved. You can log in now." : undefined} />
    </SessionGate>
  );
}
