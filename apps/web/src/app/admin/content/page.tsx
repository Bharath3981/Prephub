import type { Metadata } from "next";
import { CategoriesPage } from "@/components/admin/content/categories-page";

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  return <CategoriesPage />;
}
