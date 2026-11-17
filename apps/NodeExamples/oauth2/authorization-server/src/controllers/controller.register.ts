import type { NextFunction, Request, Response } from "express";
import * as registrationService from "../services/service.registration.js";
import { sendHtml } from "../utils/util.html.js";
import { readText } from "../utils/util.input.js";
import { errorPage } from "../views/view.error.js";
import { loginPage } from "../views/view.login.js";
import { registerPage } from "../views/view.register.js";

const EXPIRED = "This sign-in has expired. Please go back to the application and start again.";

const bodyOf = (req: Request): Record<string, unknown> => (typeof req.body === "object" && req.body !== null ? req.body : {});

// POST /register/start   form: request_id   (the "Create an account" button of the sign-in page)
// A POST, not a link, so the request id never appears in an address (addresses end up in logs and in the history).
export async function start(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const requestId = readText(bodyOf(req), "request_id", 100);
    const open = await registrationService.findOpenRequest(requestId);
    if (!open || !requestId) {
      sendHtml(res, 400, errorPage(EXPIRED));
      return;
    }
    sendHtml(res, 200, registerPage(open.clientName, requestId));
  } catch (error) {
    next(error);
  }
}

// POST /register   form: request_id, name, email, password, confirm
export async function submit(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = bodyOf(req);
    const requestId = readText(body, "request_id", 100);

    const result = await registrationService.register({
      requestId,
      name: readText(body, "name", 300),
      email: readText(body, "email", 400),
      password: readText(body, "password", 200),
      confirm: readText(body, "confirm", 200),
    });

    switch (result.kind) {
      case "expired":
        sendHtml(res, 400, errorPage(EXPIRED));
        return;
      case "invalid":
        // the same page again, with the same request id, a message under each wrong field, and what was typed (never a password)
        sendHtml(res, result.status, registerPage(result.clientName, requestId ?? "", { errors: result.errors, values: result.values }));
        return;
      case "ok":
        // the account exists: back to the sign-in page, with the email filled in. The person still signs in with it.
        sendHtml(res, 201, loginPage(result.clientName, requestId ?? "", { notice: "Account created. Sign in with it.", email: result.email }));
        return;
    }
  } catch (error) {
    next(error);
  }
}
