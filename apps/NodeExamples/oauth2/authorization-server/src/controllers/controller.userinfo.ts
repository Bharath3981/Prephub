import type { NextFunction, Request, Response } from "express";
import type { UserInfoResponse } from "../dtos/dto.userinfo.js";
import * as userInfoService from "../services/service.userinfo.js";

// GET or POST /userinfo   header: Authorization: Bearer <access token>
// The token must be in the HEADER. A token in the address would end up in logs and in the browser history, so
// "?access_token=..." is not read at all.
export async function userinfo(req: Request, res: Response<UserInfoResponse | { error: string; error_description: string }>, next: NextFunction): Promise<void> {
  try {
    const header = req.get("authorization");

    // No credentials at all: say what is expected, without an error code (RFC 6750, section 3.1).
    if (header === undefined) {
      res.status(401).set("WWW-Authenticate", "Bearer").json({ error: "invalid_token", error_description: "A bearer access token is required." });
      return;
    }

    const token = /^Bearer\s+(\S+)$/i.exec(header)?.[1];
    const result = token ? await userInfoService.getUserInfo(token) : ({ kind: "invalid-token" } as const);

    switch (result.kind) {
      case "ok":
        res.json(result.claims);
        return;
      case "invalid-token":
        res.status(401).set("WWW-Authenticate", 'Bearer error="invalid_token"').json({ error: "invalid_token", error_description: "The access token is missing, invalid or expired." });
        return;
      case "insufficient-scope":
        res.status(403).set("WWW-Authenticate", 'Bearer error="insufficient_scope", scope="openid"').json({ error: "insufficient_scope", error_description: "The openid scope is required." });
        return;
    }
  } catch (error) {
    next(error);
  }
}
