import type { Metadata } from "next";
import { JobsPage } from "@/components/admin/jobs-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Jobs" };

export default function Page() {
  return <JobsPage />;
}
