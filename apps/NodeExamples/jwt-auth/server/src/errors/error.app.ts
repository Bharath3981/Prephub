// Errors that are thrown on purpose. The error middleware turns each one into an HTTP answer,
// so the code that throws says WHAT went wrong ("not allowed") and never touches the response.
import type { FieldError } from "../dtos/dto.common.js";

export class AppError extends Error {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>; // extra response headers, for example Allow on a 405

  constructor(status: number, message: string, headers: Record<string, string> = {}) {
    super(message);
    this.name = new.target.name;
    this.status = status;
    this.headers = headers;
  }
}

// 400: the request is not what we expect
export class BadRequestError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

// 400 with a list of the fields that are wrong
export class ValidationError extends AppError {
  readonly fields: FieldError[];

  constructor(fields: FieldError[]) {
    super(400, "Validation failed.");
    this.fields = fields;
  }
}

// 401: who are you? (not logged in, or wrong credentials)
export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(401, message);
  }
}

// 403: we know what you want, and you are not allowed (for example a foreign origin)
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

// 409: the request is fine, but it clashes with what already exists (for example an email that is already registered)
export class ConflictError extends AppError {
  constructor(message: string) {
    super(409, message);
  }
}

// 405: the path exists, but not for this HTTP method. The Allow header lists the methods that work.
export class MethodNotAllowedError extends AppError {
  constructor(allowed: readonly string[]) {
    super(405, "Method not allowed.", { Allow: allowed.join(", ") });
  }
}

// 415: the body is not JSON
export class UnsupportedMediaTypeError extends AppError {
  constructor() {
    super(415, "Content-Type must be application/json.");
  }
}
