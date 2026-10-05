import type { Metadata } from "next";
import Link from "next/link";
import { ResetForm } from "@/components/auth/reset-form";
import { first, type SearchParams } from "@/lib/url";

export const metadata: Metadata = { title: "Choose a password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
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
