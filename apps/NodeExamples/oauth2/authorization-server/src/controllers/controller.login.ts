import type { NextFunction, Request, Response } from "express";
import * as loginService from "../services/service.login.js";
import { describeScopes } from "../services/service.consent.js";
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
      case "ok":
        sendHtml(res, 200, consentPage(result.clientName, result.requestId, result.user, describeScopes(result.scope)));
        return;
    }
  } catch (error) {
    next(error);
  }
}
