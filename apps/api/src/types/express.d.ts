// Tell TypeScript what our middleware adds to every Express request.
declare global {
  namespace Express {
    interface Request {
      id: string;
      /** Set by `protect`; undefined on public routes. */
      auth?: import("./type.auth.js").AuthContext;
    }
  }
}

export {};
