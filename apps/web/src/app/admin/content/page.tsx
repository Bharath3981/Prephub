import type { Metadata } from "next";
import { CategoriesPage } from "@/components/admin/content/categories-page";

// Admin pages sit behind a client-side login guard (the admin shell shows a spinner until the user is known),
// so Next.js 16 cannot validate them for "instant navigation" in dev. They are personal pages, never prerendered.
export const instant = false;

export const metadata: Metadata = { title: "Content" };

export default function ContentPage() {
  return <CategoriesPage />;
}
