import { ApiRequestError } from "./errors";

/** One GET with a single retry: an API restart or a dropped connection should not become an error page. */
export async function getWithRetry(url: string, init: RequestInit): Promise<Response> {
  let res: Response | undefined;
  for (let attempt = 0; attempt < 2 && !res; attempt++) {
    try {
      const r = await fetch(url, init);
      if (r.status >= 500 && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        continue;
      }
      res = r;
    } catch {
      if (attempt === 1) throw new ApiRequestError(0, "NETWORK", "The API is not reachable");
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  if (!res) throw new ApiRequestError(0, "NETWORK", "The API is not reachable");
  return res;
}
