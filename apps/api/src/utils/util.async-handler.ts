import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Express 4 does not catch rejected promises from async handlers. This wrapper
 * forwards any rejection to next(), so it reaches the global error middleware.
 */
export const asyncHandler =
  <P, ResBody, ReqBody, ReqQuery>(
    handler: (
      req: Request<P, ResBody, ReqBody, ReqQuery>,
      res: Response<ResBody>,
      next: NextFunction,
    ) => Promise<unknown>,
  ): RequestHandler<P, ResBody, ReqBody, ReqQuery> =>
  (req, res, next) => {
    handler(req, res, next).catch(next);
  };
