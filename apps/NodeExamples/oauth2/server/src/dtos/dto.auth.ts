// What the auth endpoints send.
export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  role: string;
}

// GET /api/auth/me
export interface MeResponse {
  user: SessionUser;
}
