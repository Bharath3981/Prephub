import type { Metadata } from "next";
import { AccountPage } from "@/components/admin/account-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "My account" };

export default function Account() {
  return <AccountPage />;
}
