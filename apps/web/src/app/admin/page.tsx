import { Dashboard } from "@/components/admin/dashboard";

// Admin pages sit behind a client-side login guard (the admin shell shows a spinner until the user is known),
// so Next.js 16 cannot validate them for "instant navigation" in dev. They are personal pages, never prerendered.
export const instant = false;

export default function AdminHome() {
  return <Dashboard />;
}
