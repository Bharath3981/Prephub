/** An error response from the API (or a failure to reach it, status 0). */
export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }

  /** Field-level problems from a 422, as { "body.title": "Required" }. */
  get fieldErrors(): Record<string, string> {
    if (!Array.isArray(this.details)) return {};
    const out: Record<string, string> = {};
    for (const item of this.details as { path?: string; message?: string }[]) {
      if (item.path && item.message) out[item.path] = item.message;
    }
    return out;
  }
}

/** Reads the API's error envelope; tolerates a non-JSON body (a proxy error page, say). */
export const errorFromResponse = async (res: Response): Promise<ApiRequestError> => {
  try {
    const body = (await res.json()) as { error?: { code?: string; message?: string; details?: unknown; requestId?: string } };
    return new ApiRequestError(
      res.status,
      body.error?.code ?? "UNKNOWN",
      body.error?.message ?? res.statusText,
      body.error?.details,
      body.error?.requestId,
    );
  } catch {
    return new ApiRequestError(res.status, "UNKNOWN", res.statusText || "Request failed");
  }
};
