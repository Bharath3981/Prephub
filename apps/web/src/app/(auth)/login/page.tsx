import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { SessionGate } from "@/components/auth/session-gate";
import { safeNext } from "@/lib/safe-redirect";
import { first, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

async function LoginPageContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const next = safeNext(first(sp.next)); // never trust ?next= blindly
  return (
    <SessionGate next={next}>
      <LoginForm next={next} notice={first(sp.reset) ? "Your password was saved. You can log in now." : undefined} />
    </SessionGate>
  );
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function LoginPage(props: ComponentProps<typeof LoginPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <LoginPageContent {...props} />
    </Suspense>
  );
}
