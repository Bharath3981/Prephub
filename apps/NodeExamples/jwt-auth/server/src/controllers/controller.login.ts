// A controller reads the request, calls the service, and sends the answer. No business rules, no SQL.
import type { LoginRequest, LoginResponse, LogoutRequest } from "../dtos/dto.login.js";
import type { MessageResponse } from "../dtos/dto.common.js";
import { toLoginResponse } from "../mappers/mapper.login.js";
import type { LoginService } from "../services/service.login.js";
import { asyncHandler } from "../utils/util.async-handler.js";
import { asText } from "../utils/util.input.js";

export const createLoginController = (loginService: LoginService) => ({
  // POST /api/auth/login   body: { email, password }
  login: asyncHandler<LoginRequest, LoginResponse>(async (req, res) => {
    const result = await loginService.login(asText(req.body?.email), asText(req.body?.password), {
      userAgent: req.get("user-agent") ?? null,
      ipAddress: req.ip ?? null,
    });
    res.json(toLoginResponse(result));
  }),

  // POST /api/auth/logout   body: { sessionId }
  logout: asyncHandler<LogoutRequest, MessageResponse>(async (req, res) => {
    await loginService.logout(asText(req.body?.sessionId));
    res.json({ message: "Logged out" });
  }),
});

export type LoginController = ReturnType<typeof createLoginController>;
