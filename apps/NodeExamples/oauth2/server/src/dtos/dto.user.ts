// What the users endpoint sends.
export interface UserListItem {
  id: string;
  name: string;
  email: string | null;
  role: string;
  lastLoginAt: string; // ISO date
}

export interface UsersResponse {
  data: UserListItem[];
}
