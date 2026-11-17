import type { NextFunction, Request, Response } from "express";
import * as loginService from "../services/service.login.js";
import { describeScopes } from "../services/service.consent.js";
import { findOpenRequest } from "../services/service.registration.js";
import { sendHtml } from "../utils/util.html.js";
import { readText } from "../utils/util.input.js";
import { consentPage } from "../views/view.consent.js";
import { errorPage } from "../views/view.error.js";
import { loginPage } from "../views/view.login.js";

// POST /login   form: request_id, email, password   (the form of the page that /authorize showed)
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // req.body is filled by the form parser of the route; for any other content type it is empty.
    const body: Record<string, unknown> = typeof req.body === "object" && req.body !== null ? req.body : {};
    const email = readText(body, "email", 254);

    const result = await loginService.signIn({
      requestId: readText(body, "request_id", 100),
      email,
      password: readText(body, "password", 128),
    });

    switch (result.kind) {
      case "expired":
        sendHtml(res, 400, errorPage("This sign-in has expired. Please go back to the application and start again."));
        return;
      case "invalid-credentials":
        // the same page again, with the same request id, one message, and the email kept (never the password)
        sendHtml(res, 401, loginPage(result.clientName, result.requestId, { error: "Invalid email or password.", email: email ?? undefined }));
        return;
      case "approved":
        res.redirect(302, result.redirectUrl); // allowed before: straight back to the app, with the code
        return;
      case "ok":
        sendHtml(res, 200, consentPage(result.clientName, result.requestId, result.user, describeScopes(result.scope)));
        return;
    }
  } catch (error) {
    next(error);
  }
}

// POST /signin   form: request_id   (the "Back to sign in" button of the registration page)
export async function signinPage(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body: Record<string, unknown> = typeof req.body === "object" && req.body !== null ? req.body : {};
    const requestId = readText(body, "request_id", 100);
    const open = await findOpenRequest(requestId);
    if (!open || !requestId) {
      sendHtml(res, 400, errorPage("This sign-in has expired. Please go back to the application and start again."));
      return;
    }
    sendHtml(res, 200, loginPage(open.clientName, requestId));
  } catch (error) {
    next(error);
  }
}
