import type { Metadata } from "next";
import { AuditPage } from "@/components/admin/audit-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return <AuditPage />;
}
