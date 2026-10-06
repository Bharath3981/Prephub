import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/auth/reset-form";
import { first, type SearchParams } from "@/lib/url";
import { Suspense, type ComponentProps } from "react";
import { PageFallback } from "@/components/public/page-fallback";

export const metadata: Metadata = { title: "Choose a password", robots: { index: false }, referrer: "no-referrer" };

async function ResetPasswordPageContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const token = first((await searchParams).token);
  if (!token) {
    return (
      <div className="space-y-3 text-center">
        <h1 className="text-xl font-semibold">This link is incomplete</h1>
        <p className="text-sm text-muted">Open the link from your email again, or request a new one.</p>
        <Link href="/forgot-password" className="text-accent hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }
  return <ResetForm token={token} />;
}

/** The page reads request data (params / searchParams), so it streams in behind a Suspense boundary; the layout around it is prerendered. */
export default function ResetPasswordPage(props: ComponentProps<typeof ResetPasswordPageContent>) {
  return (
    <Suspense fallback={<PageFallback />}>
      <ResetPasswordPageContent {...props} />
    </Suspense>
  );
}
