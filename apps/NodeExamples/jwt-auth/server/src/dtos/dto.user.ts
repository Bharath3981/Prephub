// What the users endpoint sends.

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
}

export interface UsersResponse {
  data: UserListItem[];
}
