/** Who is making the request. Attached to req.auth by the protect middleware. */
export interface AuthContext {
  userId: string;
  email: string;
  name: string;
  role: string;
  permissions: readonly string[];
  sessionId: string;
}
