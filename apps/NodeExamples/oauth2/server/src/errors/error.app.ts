// An error that knows its HTTP status. Services throw these; errorHandler turns them into the answer.
export class AppError extends Error {
  readonly status: number;
  readonly headers: Record<string, string>;

  constructor(status: number, message: string, headers: Record<string, string> = {}) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.headers = headers;
  }
}

// 401: nobody is logged in (no session, or an expired or ended one).
export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(401, message);
  }
}

// 403: the request is understood and refused (here: it comes from another website).
export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, message);
  }
}

// 405: the path exists, but not for this HTTP method. `allowed` goes into the Allow header.
export class MethodNotAllowedError extends AppError {
  constructor(allowed: readonly string[]) {
    super(405, "Method not allowed.", { Allow: allowed.join(", ") });
  }
}

// 502: we asked another server (the authorization server) and it did not answer, or answered nonsense.
export class BadGatewayError extends AppError {
  constructor(message: string) {
    super(502, message);
  }
}

// A login that did not work. It is NOT shown as JSON: the user is in the middle of a page navigation, so the controller
// sends them to our login page with a short `code` (a fixed word, never text that came from outside). `reason` is for the
// server log only and may say more.
export type LoginFailureCode = "access_denied" | "state_mismatch" | "invalid_response" | "login_failed" | "provider_unavailable";

export class LoginFailure extends Error {
  readonly code: LoginFailureCode;

  constructor(code: LoginFailureCode, reason: string) {
    super(reason);
    this.name = "LoginFailure";
    this.code = code;
  }
}
