// What the register endpoint receives and sends.
import { z } from "zod";
import { emailField } from "./dto.common.js";
import type { MessageResponse } from "./dto.common.js";
import type { AuthUser } from "./dto.login.js";

const name = z
  .string({ required_error: "Name is required.", invalid_type_error: "Name must be text." })
  .trim()
  .min(1, "Name is required.")
  .max(100, "Name is too long.");

// A NEW password has rules (a login password does not: it only has to match what was stored).
//   - at least 12 characters: length matters more than mixing symbols
//   - at most 72 BYTES: bcrypt silently ignores everything after 72 bytes, so two long passwords that differ only after
//     that point would be the same password. We refuse such a password instead of cutting it. (An accented letter or an
//     emoji is more than one byte, which is why we count bytes and not characters.)
const password = z
  .string({ required_error: "Password is required.", invalid_type_error: "Password must be text." })
  .min(12, "Password must be at least 12 characters.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password is too long (72 bytes at most).");

// .strict(): a field we do not know is an error. The role is NOT a field: nobody can pick their own role.
export const registerSchema = z
  .object({ name, email: emailField, password })
  .strict()
  .superRefine((data, context) => {
    // this runs only when every field above is already valid
    const lowered = data.password.toLowerCase();
    if (lowered === data.email || lowered === data.name.toLowerCase()) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["password"], message: "Password must not be your email or your name." });
    }
  });
export type RegisterRequest = z.infer<typeof registerSchema>;

export interface RegisterResponse extends MessageResponse {
  user: AuthUser;
}
