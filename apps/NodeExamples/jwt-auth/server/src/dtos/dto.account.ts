// What the account endpoints (forgot password, change password) receive.

export interface ForgotPasswordRequest {
  email?: unknown;
}

export interface ChangePasswordRequest {
  currentPassword?: unknown;
  newPassword?: unknown;
}
