import type { NextFunction, Request, RequestHandler, Response } from "express";

// Express 4 does not catch errors thrown inside an async function. This wrapper hands them to the error middleware,
// so controllers and middlewares can simply `throw` (or let a rejected promise bubble up) instead of using try/catch.
// The two type parameters are the request body and the response body of the route.
export const asyncHandler =
  <ReqBody = unknown, ResBody = unknown>(
    fn: (req: Request<object, ResBody, ReqBody>, res: Response<ResBody>, next: NextFunction) => Promise<void>,
  ): RequestHandler<object, ResBody, ReqBody> =>
  (req, res, next) => {
    fn(req, res, next).catch(next);
  };
