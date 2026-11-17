// The demo people of the authorization server. These are TEST accounts for this example only: the passwords are written
// here on purpose, so you can log in with them. Nothing here is a real account.
// `yarn db:setup` stores each password as a bcrypt hash (the table never holds the password itself).
export interface SeedUser {
  name: string;
  email: string;
  password: string;
  disabled: boolean;
}

export const SEED_USERS: readonly SeedUser[] = [
  { name: "Asha Rao", email: "asha@example.com", password: "asha-demo-password-1", disabled: false },
  { name: "Ben Carter", email: "ben@example.com", password: "ben-demo-password-2", disabled: false },
  { name: "Chitra Iyer", email: "chitra@example.com", password: "chitra-demo-password-3", disabled: false },
  // switched off on purpose: used to check that a disabled person cannot log in
  { name: "Dev Patel", email: "dev@example.com", password: "dev-demo-password-4", disabled: true },
];
