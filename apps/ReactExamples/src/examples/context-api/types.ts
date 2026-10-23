export type Theme = "light" | "dark";

export interface User {
  id: string;
  name: string;
  role: "admin" | "customer";
}
