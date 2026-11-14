import type { RegisterResponse } from "../dtos/dto.register.js";
import type { CreatedUser } from "../repos/repo.user.js";

export const toRegisterResponse = (created: CreatedUser): RegisterResponse => ({
  message: "Registered",
  user: { id: created.id, name: created.name, email: created.email, role: created.role },
});
