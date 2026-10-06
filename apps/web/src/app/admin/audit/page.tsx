import type { Metadata } from "next";
import { AuditPage } from "@/components/admin/audit-page";

// Admin pages sit behind a client-side login guard (the admin shell shows a spinner until the user is known),
// so Next.js 16 cannot validate them for "instant navigation" in dev. They are personal pages, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return <AuditPage />;
}
