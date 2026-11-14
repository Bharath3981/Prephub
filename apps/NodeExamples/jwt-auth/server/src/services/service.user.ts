import type { UserListRow, UserRepo } from "../repos/repo.user.js";

export const createUserService = ({ userRepo }: { userRepo: UserRepo }) => ({
  list: (): Promise<UserListRow[]> => userRepo.list(),
});

export type UserService = ReturnType<typeof createUserService>;
