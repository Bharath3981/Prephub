// Builds valid test data. A test passes only the fields it cares about.
import type { AuthUser } from "@/lib/api/types";

export const makeAuthUser = (overrides: Partial<AuthUser> = {}): AuthUser => ({
  id: "user-1",
  email: "staff@example.test",
  name: "Test Staff",
  role: "EDITOR",
  permissions: ["admin.access"],
  ...overrides,
});
