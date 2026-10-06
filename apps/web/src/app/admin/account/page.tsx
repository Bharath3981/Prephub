import type { Metadata } from "next";
import { AccountPage } from "@/components/admin/account-page";

export const metadata: Metadata = { title: "My account" };

export default function Account() {
  return <AccountPage />;
}
