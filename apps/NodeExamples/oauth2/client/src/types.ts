// The shapes the Express API sends back (the client and the server are separate projects, so each keeps its own copy).
export interface Account {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string; // ACTIVE or DISABLED
}

export interface ListedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string; // ACTIVE or DISABLED
}

export interface UsersResponse {
  data: ListedUser[];
}
