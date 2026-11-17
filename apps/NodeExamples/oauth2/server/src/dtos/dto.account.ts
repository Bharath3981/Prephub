// What the account endpoint sends: the person who is logged in.
export interface AccountResponse {
  id: string;
  name: string;
  email: string | null;
  role: string;
  createdAt: string; // ISO date: the first login
  lastLoginAt: string; // ISO date
}
