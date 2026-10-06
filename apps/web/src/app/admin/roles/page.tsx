import type { Metadata } from "next";
import { RolesPage } from "@/components/admin/people/roles-page";

export const metadata: Metadata = { title: "Roles" };

export default function Page() {
  return <RolesPage />;
}
