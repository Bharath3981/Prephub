import type { AuthContext } from "../types/type.auth.js";

/** The "who did it" part of an audit event, taken from the authenticated request. */
export const actorOf = (auth: AuthContext) => ({ id: auth.userId, email: auth.email, role: auth.role });
