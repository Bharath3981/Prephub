import { z } from "zod";

/**
 * bcrypt only uses the first 72 bytes of a password and silently ignores the rest, so we
 * refuse longer passwords instead of truncating them.
 */
export const NewPasswordSchema = z
  .string()
  .min(12, "must be at least 12 characters")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "must be at most 72 bytes");

const emptyParams = z.object({}).default({});

export const ForgotPasswordRequestSchema = z.object({
  body: z.object({ email: z.string().trim().toLowerCase().email().max(254) }).strict(),
  params: emptyParams,
  query: emptyParams,
});
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

export const ResetPasswordRequestSchema = z.object({
  body: z
    .object({
      token: z.string().min(20).max(200).describe("The token from the emailed link"),
      password: NewPasswordSchema,
    })
    .strict(),
  params: emptyParams,
  query: emptyParams,
});
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;

export const ChangePasswordRequestSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1).max(128),
      newPassword: NewPasswordSchema,
    })
    .strict(),
  params: emptyParams,
  query: emptyParams,
});
export type ChangePasswordRequest = z.infer<typeof ChangePasswordRequestSchema>;

export const MessageResponseSchema = z.object({ message: z.string() });
export type MessageResponse = z.infer<typeof MessageResponseSchema>;

export const ForgotPasswordResponseSchema = MessageResponseSchema.extend({
  resetLink: z
    .string()
    .url()
    .optional()
    .describe("Local development only (`SHOW_RESET_LINK=true`), and only for an active account"),
});
export type ForgotPasswordResponse = z.infer<typeof ForgotPasswordResponseSchema>;
