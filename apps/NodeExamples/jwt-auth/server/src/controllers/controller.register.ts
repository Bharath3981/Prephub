import type { NextFunction, Request, Response } from "express";
import type { RegisterRequest, RegisterResponse } from "../dtos/dto.register.js";
import { toRegisterResponse } from "../mappers/mapper.register.js";
import * as registerService from "../services/service.register.js";
import { asText } from "../utils/util.input.js";

// POST /api/auth/register   body: { name, email, password }
export async function register(req: Request<object, RegisterResponse, RegisterRequest>, res: Response<RegisterResponse>, next: NextFunction): Promise<void> {
  try {
    const created = await registerService.register(asText(req.body?.name), asText(req.body?.email), asText(req.body?.password));
    res.status(201).json(toRegisterResponse(created)); // 201 Created: a new user now exists
  } catch (error) {
    next(error);
  }
}
