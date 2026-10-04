import { z } from "zod";

export const LoginRequestSchema = z.object({
  body: z
    .object({
      email: z
        .string()
        .trim()
        .toLowerCase()
        .email()
        .max(254)
        .describe("Staff email address"),
      password: z.string().min(1).max(128),
    })
    .strict(),
  params: z.object({}).default({}),
  query: z.object({}).default({}),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

/** The user as the client sees it. Never includes the password hash. */
export const AuthUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  role: z.string().describe("Role name, e.g. ADMIN"),
  permissions: z.array(z.string()).describe("Permission keys, e.g. entry.edit"),
});
export type AuthUser = z.infer<typeof AuthUserSchema>;

export const LoginResponseSchema = z.object({ user: AuthUserSchema });
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export const MeResponseSchema = z.object({ user: AuthUserSchema });
export type MeResponse = z.infer<typeof MeResponseSchema>;

export const SessionSchema = z.object({
  id: z.string().uuid(),
  userAgent: z.string().nullable(),
  ipAddress: z.string().nullable(),
  createdAt: z.string().describe("ISO 8601"),
  lastUsedAt: z.string().describe("ISO 8601"),
  expiresAt: z.string().describe("ISO 8601"),
  current: z.boolean().describe("True for the session making this request"),
});
export type SessionResponse = z.infer<typeof SessionSchema>;

export const SessionListResponseSchema = z.object({ sessions: z.array(SessionSchema) });
export type SessionListResponse = z.infer<typeof SessionListResponseSchema>;

export const RevokeSessionRequestSchema = z.object({
  body: z.object({}).default({}),
  params: z.object({ id: z.string().uuid() }),
  query: z.object({}).default({}),
});
export type RevokeSessionRequest = z.infer<typeof RevokeSessionRequestSchema>;

export const LogoutResponseSchema = z.object({ loggedOut: z.literal(true) });
export type LogoutResponse = z.infer<typeof LogoutResponseSchema>;

/** Refresh returns the same shape as /me: the user, with fresh cookies set. */
export type RefreshResponse = MeResponse;
