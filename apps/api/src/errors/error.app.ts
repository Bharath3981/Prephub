/**
 * Base class for operational errors: problems we expect and can describe to the
 * client (bad input, missing record, no permission). Anything that is NOT an
 * AppError is treated as a bug and answered with a generic 500.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad request", details?: unknown) {
    super(400, "BAD_REQUEST", message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required") {
    super(401, "UNAUTHORIZED", message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to do this") {
    super(403, "FORBIDDEN", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, "NOT_FOUND", message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(409, "CONFLICT", message);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: unknown) {
    super(422, "VALIDATION_ERROR", message, details);
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "Service temporarily unavailable") {
    super(503, "SERVICE_UNAVAILABLE", message);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests, try again later") {
    super(429, "TOO_MANY_REQUESTS", message);
  }
}

/**
 * A Google login that did not succeed. `publicCode` goes to the login page; `reason` (and the email) only to the
 * audit log, so the page does not explain which check failed.
 */
export class GoogleLoginError extends AppError {
  constructor(
    public readonly publicCode: "failed" | "cancelled" | "not_allowed",
    public readonly reason: string,
    public readonly email?: string,
  ) {
    super(401, "GOOGLE_LOGIN_FAILED", "Google login failed");
  }
}

/** Separate code so the web app knows to call /auth/refresh instead of sending the user to login. */
export class TokenExpiredError extends AppError {
  constructor() {
    super(401, "TOKEN_EXPIRED", "Access token expired");
  }
}
