// Account management. Both operations are still DUMMIES: an example should not change real passwords.
export const createAccountService = () => ({
  // TODO: create a one-time reset token ("PasswordResetToken" table), store its hash, and email the reset link.
  forgotPassword: async (_email: string): Promise<void> => {},

  // TODO: check the session, verify the current password, save the hash of the new one.
  changePassword: async (_currentPassword: string, _newPassword: string): Promise<void> => {},
});

export type AccountService = ReturnType<typeof createAccountService>;
