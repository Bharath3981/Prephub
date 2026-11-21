// The shapes the Express API sends back (the client and the server are separate projects, so each keeps its own copy).

// The person who is logged in, as GET /api/auth/me tells it.
export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  picture: string | null; // an https address to use as the source of an image (Google sends one), or null: show the icon
  role: string; // ADMIN, EDITOR or VIEWER
}

export interface MeResponse {
  user: SessionUser;
}

export interface MessageResponse {
  message: string;
}

// GET /api/auth/providers: the ways to log in that the server has set up (one button each).
export interface LoginProvider {
  id: string; // "local" or "google"
  label: string; // what to call it on the button
  loginUrl: string; // where the button leads: a full page navigation, ?returnTo=... can be added
}

export interface ProvidersResponse {
  providers: LoginProvider[];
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
