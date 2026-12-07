import type { ReactNode } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";

// was: Page.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout> on every dashboard page.
// Now one layout.tsx wraps every page inside /dashboard, and stays mounted while you switch between them.
export default function DashboardRootLayout({ children }: { children: ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
