import { Dashboard } from "@/components/admin/dashboard";

// The page is a login-guarded client screen: nothing of it can be prerendered, so the dev-time instant check cannot apply.
export const instant = false;

export default function AdminHome() {
  return <Dashboard />;
}
