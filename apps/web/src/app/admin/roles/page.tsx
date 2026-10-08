import type { Metadata } from "next";
import { RolesPage } from "@/components/admin/people/roles-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Roles" };

export default function Page() {
  return <RolesPage />;
}
