import type { NextFunction, Request, Response } from "express";
import * as authorizeService from "../services/service.authorize.js";
import { sendHtml } from "../utils/util.html.js";
import { errorPage } from "../views/view.error.js";
import { loginPage } from "../views/view.login.js";

// GET /authorize?response_type=code&client_id=...&redirect_uri=...&scope=...&state=...&code_challenge=...&code_challenge_method=S256
// The service decides; the controller only turns the decision into an HTTP answer.
export async function authorize(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await authorizeService.validate(req.query);

    switch (result.kind) {
      case "error-page":
        sendHtml(res, 400, errorPage(result.message)); // never a redirect: the app or its address cannot be trusted
        return;
      case "redirect-error":
        res.redirect(302, result.redirectUrl); // the app is known: tell it what was wrong
        return;
      case "login":
        sendHtml(res, 200, loginPage(result.clientName, result.requestId));
        return;
    }
  } catch (error) {
    next(error);
  }
}
