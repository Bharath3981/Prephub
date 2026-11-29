import type { AuthContext } from "../types/type.auth.js";

/** The "who did it" part of an audit event, taken from the authenticated request. */
export const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });

/** The same, for a login in progress: there is a user row but no authenticated request yet. */
export const actorOfUser = (user: { id: string; email: string; role: { name: string } }) => ({
  id: user.id,
  email: user.email,
  role: user.role.name,
});
