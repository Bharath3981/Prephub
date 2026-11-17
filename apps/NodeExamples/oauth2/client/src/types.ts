// The shapes the Express API sends back (the client and the server are separate projects, so each keeps its own copy).

// The person who is logged in, as GET /api/auth/me tells it.
export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  role: string; // ADMIN, EDITOR or VIEWER
}

export interface MeResponse {
  user: SessionUser;
}

export interface MessageResponse {
  message: string;
}

// GET /api/account
export interface Account extends SessionUser {
  createdAt: string; // ISO date: the first login
  lastLoginAt: string; // ISO date
}

// a row of GET /api/users
export interface ListedUser extends SessionUser {
  lastLoginAt: string;
}

export interface UsersResponse {
  data: ListedUser[];
}
