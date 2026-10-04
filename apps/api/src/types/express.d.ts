// Tell TypeScript that our middleware adds `id` to every Express request.
declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}

export {};
