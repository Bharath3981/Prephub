import type { NextFunction, Request, Response } from "express";
import type { ClientAuth, TokenError, TokenResponse } from "../dtos/dto.token.js";
import * as tokenExchangeService from "../services/service.token-exchange.js";
import { readText } from "../utils/util.input.js";

// Reads "Authorization: Basic base64(client_id:client_secret)". Both parts are form-encoded before they are joined.
// null: there is no such header. "malformed": there is one, but it cannot be read.
const readBasicAuth = (header: string | undefined): ClientAuth | "malformed" | null => {
  if (header === undefined) return null;
  const match = /^Basic\s+(\S+)$/i.exec(header);
  if (!match?.[1]) return "malformed";
  try {
    const decoded = Buffer.from(match[1], "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator < 1) return "malformed";
    return {
      clientId: decodeURIComponent(decoded.slice(0, separator).replace(/\+/g, " ")),
      clientSecret: decodeURIComponent(decoded.slice(separator + 1).replace(/\+/g, " ")),
    };
  } catch {
    return "malformed";
  }
};

// POST /token   form: grant_type, and either (code, redirect_uri, code_verifier) or (refresh_token, scope), and the app's credentials
// The app proves who it is with its secret, in ONE of two ways: the Authorization header, or client_id and client_secret in the form.
export async function token(req: Request, res: Response<TokenResponse | TokenError>, next: NextFunction): Promise<void> {
  try {
    const body: Record<string, unknown> = typeof req.body === "object" && req.body !== null ? req.body : {};

    const basic = readBasicAuth(req.get("authorization"));
    const formClientId = readText(body, "client_id", 100);
    const formClientSecret = readText(body, "client_secret", 200);
    const usesForm = formClientSecret !== null || body.client_secret !== undefined;

    // Two ways at once is a mistake we refuse; a header we cannot read is a failed login of the app.
    if (basic !== null && usesForm) {
      res.status(400).json({ error: "invalid_request", error_description: "Use ONE way to send the client credentials." });
      return;
    }
    if (basic === "malformed") {
      res.status(401).set("WWW-Authenticate", 'Basic realm="oauth2"').json({ error: "invalid_client", error_description: "Client authentication failed." });
      return;
    }

    const clientAuth: ClientAuth | null = basic ?? (formClientId && formClientSecret ? { clientId: formClientId, clientSecret: formClientSecret } : null);

    const grantType = readText(body, "grant_type", 50);
    const tokenRequest = {
      grantType,
      code: readText(body, "code", 200),
      redirectUri: readText(body, "redirect_uri", 2000),
      codeVerifier: readText(body, "code_verifier", 200),
      refreshToken: readText(body, "refresh_token", 200),
      scope: readText(body, "scope", 500),
      clientAuth,
    };

    // The grant decides what happens. Any other value (or none) goes to exchangeCode, which answers with the right error.
    const result =
      grantType === "refresh_token" ? await tokenExchangeService.refreshTokens(tokenRequest) : await tokenExchangeService.exchangeCode(tokenRequest);

    // A token answer must never be stored by a browser or a proxy (Cache-Control: no-store is also set for every answer).
    res.set("Pragma", "no-cache");

    if (result.kind === "ok") {
      res.json(result.response);
      return;
    }
    if (result.status === 401 && basic !== null) res.set("WWW-Authenticate", 'Basic realm="oauth2"');
    res.status(result.status).json({ error: result.error, error_description: result.description });
  } catch (error) {
    next(error);
  }
}
