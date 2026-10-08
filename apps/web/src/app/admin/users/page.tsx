import type { Metadata } from "next";
import { UsersPage } from "@/components/admin/people/users-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Users" };

export default function Page() {
  return <UsersPage />;
}
