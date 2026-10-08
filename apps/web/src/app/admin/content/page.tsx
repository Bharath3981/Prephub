import type { Metadata } from "next";
import { CategoriesPage } from "@/components/admin/content/categories-page";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  return <CategoriesPage />;
}
