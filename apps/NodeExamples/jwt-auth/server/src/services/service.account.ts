// Account management. Both operations are still DUMMIES: an example should not change real passwords.

// TODO: create a one-time reset token ("PasswordResetToken" table), store its hash, and email the reset link.
export async function forgotPassword(_email: string): Promise<void> {}

// TODO: check the session, verify the current password, save the hash of the new one.
export async function changePassword(_currentPassword: string, _newPassword: string): Promise<void> {}
