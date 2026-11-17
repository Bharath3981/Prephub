import type { Request, Response } from "express";
import type { AccountResponse } from "../dtos/dto.account.js";
import { toAccountResponse } from "../mappers/mapper.user.js";
import type { ActiveSession } from "../repos/repo.session.js";

// GET /api/account   (private: requireSession ran first and put the logged-in person in res.locals)
// The account is the person who is logged in. Nobody names an id, so nobody can ask for somebody else's account.
export function get(_req: Request, res: Response<AccountResponse>): void {
  const session = res.locals.session as ActiveSession;
  res.json(toAccountResponse(session.user));
}
