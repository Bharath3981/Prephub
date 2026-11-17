import type { NextFunction, Request, Response } from "express";
import * as consentService from "../services/service.consent.js";
import { sendHtml } from "../utils/util.html.js";
import { readText } from "../utils/util.input.js";
import { errorPage } from "../views/view.error.js";

// POST /consent   form: request_id, decision (allow or deny)   (the form of the consent page)
export async function consent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body: Record<string, unknown> = typeof req.body === "object" && req.body !== null ? req.body : {};

    const result = await consentService.decide({
      requestId: readText(body, "request_id", 100),
      decision: readText(body, "decision", 10),
      remember: readText(body, "remember", 10) === "on", // a ticked checkbox sends "on"; an unticked one sends nothing
    });

    switch (result.kind) {
      case "expired":
        sendHtml(res, 400, errorPage("This sign-in has expired. Please go back to the application and start again."));
        return;
      case "not-signed-in":
        sendHtml(res, 400, errorPage("You have to sign in first. Please go back to the application and start again."));
        return;
      case "invalid":
        sendHtml(res, 400, errorPage("The answer was not valid. Please go back to the application and start again."));
        return;
      case "denied":
      case "allowed":
        // Back to the app: with error=access_denied after Deny, with the authorization code after Allow.
        // (The browser turns the POST into a GET on the way, so the code is never sent in a body again.)
        res.redirect(302, result.redirectUrl);
        return;
    }
  } catch (error) {
    next(error);
  }
}
