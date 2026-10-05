import { z } from "zod";

/** Same rules as the API (the API is the authority; this only gives instant feedback). */
export const passwordSchema = z
  .string()
  .min(12, "Use at least 12 characters")
  .refine((v) => new TextEncoder().encode(v).length <= 72, "Use at most 72 characters");

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const forgotSchema = z.object({ email: z.string().trim().min(1, "Enter your email").email("Enter a valid email") });
export type ForgotValues = z.infer<typeof forgotSchema>;

export const resetSchema = z
  .object({ password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The passwords do not match" });
export type ResetValues = z.infer<typeof resetSchema>;

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, "Enter your current password"), newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "The passwords do not match" });
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
