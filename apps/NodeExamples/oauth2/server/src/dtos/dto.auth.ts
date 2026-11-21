// What the auth endpoints send.
export interface SessionUser {
  id: string;
  name: string;
  email: string | null;
  picture: string | null; // an https address to use as the source of an image, or null (the page then shows an icon)
  role: string;
}

// GET /api/auth/me
export interface MeResponse {
  user: SessionUser;
}

// GET /api/auth/providers: the ways to log in that this server has set up. The login page shows one button for each.
export interface LoginProvider {
  id: string; // "local" or "google"
  label: string; // the text for the button
  loginUrl: string; // where the button leads (a full page navigation; ?returnTo=... can be added)
}

export interface ProvidersResponse {
  providers: LoginProvider[];
}
