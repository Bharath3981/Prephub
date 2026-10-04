import { UnauthorizedError } from "../errors/error.app.js";
import type { AuthContext } from "../types/type.auth.js";

/** Routes behind `protect` always have req.auth; this narrows the type and fails safely. */
export const authOf = (req: { auth?: AuthContext }): AuthContext => {
  if (!req.auth) throw new UnauthorizedError();
  return req.auth;
};
