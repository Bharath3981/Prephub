import type { Metadata } from "next";
import { TagsPage } from "@/components/admin/tags-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Tags" };

export default function Page() {
  return <TagsPage />;
}
