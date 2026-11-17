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
