// The shapes the Express API sends back. They mirror the interfaces in server/src/server.ts
// (the client and the server are separate projects, so each keeps its own copy).

export interface User {
  id: string; // a UUID from the "User" table
  name: string;
  email: string;
  role: string; // ADMIN, EDITOR or VIEWER
}

// a row of the user list
export interface ListedUser extends User {
  status: string; // ACTIVE or DISABLED
}

export interface MessageResponse {
  message: string;
}

// One problem with one field of a request, for example { field: "email", message: "Email is not valid." }
export interface FieldError {
  field: string;
  message: string;
}

export interface RegisterResponse extends MessageResponse {
  user: User;
}

export interface LoginResponse extends MessageResponse {
  user: User;
  sessionId: string; // the id of the new row in the "Session" table
  expiresAt: string;
}

export interface UsersResponse {
  data: ListedUser[];
}
