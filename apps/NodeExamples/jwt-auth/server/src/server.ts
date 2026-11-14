// JWT LOGIN EXAMPLE: the REST API (Express + TypeScript) on top of the PrepHub Postgres database.
//
//   POST /api/auth/login            REAL: checks the password of a user in "User", creates a "Session" row
//   POST /api/auth/logout           REAL: sets revokedAt on that "Session" row
//   GET  /api/users                 REAL: reads "User"; needs an active session (X-Session-Id header)
//   POST /api/auth/forgot-password  dummy
//   POST /api/auth/change-password  dummy (we do not change real passwords from an example)
//
// There is no JWT and no cookie yet: the login returns the session id, and the client sends it back in a header.
// The JWT (in an httpOnly cookie) is the next step and will carry that session id.
//
// Run it:   yarn dev      (port 5003; the database URL comes from apps/api/.env)
import bcrypt from "bcryptjs";
import express from "express";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { pool } from "./db.js";
import { createSession, findActiveSession, revokeSession, touchSession } from "./sessionRepo.js";
import { findUserByEmail, listUsers, type ListedUser } from "./userRepo.js";

// ---- the shapes of the data ----
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

// what a client sends (the request body). It comes from outside, so every field may be missing.
interface LoginBody {
  email?: unknown;
  password?: unknown;
}
interface LogoutBody {
  sessionId?: unknown;
}
interface ForgotPasswordBody {
  email?: unknown;
}
interface ChangePasswordBody {
  currentPassword?: unknown;
  newPassword?: unknown;
}

// what the server answers (the response body)
interface MessageResponse {
  message: string;
}
interface LoginResponse extends MessageResponse {
  user: User;
  sessionId: string;
  expiresAt: string;
}
interface UsersResponse {
  data: ListedUser[];
}

// Express types a handler as Request<Params, ResponseBody, RequestBody>. These routes have no URL params, so we use `object`.
type NoParams = object;

// Express 4 does not catch errors thrown inside an async handler. This wrapper sends them to the error handler at the bottom.
const handle =
  <ReqBody, ResBody>(
    fn: (req: Request<NoParams, ResBody, ReqBody>, res: Response<ResBody>) => Promise<void>,
  ): RequestHandler<NoParams, ResBody, ReqBody> =>
  (req, res, next) => {
    fn(req, res).catch(next);
  };

const app = express();
app.use(express.json()); // reads the JSON body into req.body

// A real bcrypt hash that matches nothing. When the email is unknown we still compare against it,
// so "no such user" takes as long as "wrong password" and cannot be told apart by timing.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

const asText = (value: unknown): string => (typeof value === "string" ? value : "");

// POST /api/auth/login   body: { email, password }
app.post(
  "/api/auth/login",
  handle<LoginBody, LoginResponse | MessageResponse>(async (req, res) => {
    const email = asText(req.body?.email).trim().toLowerCase(); // PrepHub stores emails in lowercase
    const password = asText(req.body?.password);
    if (!email || !password) {
      res.status(400).json({ message: "Email and password are required." });
      return;
    }

    const user = await findUserByEmail(email);
    const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    // One answer for every failure (unknown email, wrong password, disabled or locked account),
    // so a caller cannot find out which emails exist.
    if (!user || !passwordOk || user.status !== "ACTIVE" || user.locked) {
      res.status(401).json({ message: "Invalid email or password." });
      return;
    }

    // Note: we do not touch failedLoginCount, lockedUntil or lastLoginAt. This example only reads users and writes sessions.
    const session = await createSession(user.id, req.get("user-agent") ?? null, req.ip ?? null);
    res.json({
      message: "Logged in",
      sessionId: session.id,
      expiresAt: session.expiresAt.toISOString(),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  }),
);

// POST /api/auth/logout   body: { sessionId }
app.post(
  "/api/auth/logout",
  handle<LogoutBody, MessageResponse>(async (req, res) => {
    const sessionId = asText(req.body?.sessionId);
    if (sessionId) await revokeSession(sessionId);
    res.json({ message: "Logged out" }); // the same answer even if the session was unknown or already revoked
  }),
);

// POST /api/auth/forgot-password   body: { email }
app.post("/api/auth/forgot-password", (_req: Request<NoParams, MessageResponse, ForgotPasswordBody>, res: Response<MessageResponse>) => {
  // TODO: create a one-time reset token ("PasswordResetToken" table), store its hash, and email the reset link.
  res.json({ message: "Dummy forgot password: a reset link would be sent" });
});

// POST /api/auth/change-password   body: { currentPassword, newPassword }
app.post("/api/auth/change-password", (_req: Request<NoParams, MessageResponse, ChangePasswordBody>, res: Response<MessageResponse>) => {
  // TODO: check the session, verify the current password, save the bcrypt hash of the new one.
  res.json({ message: "Dummy change password: the password would be changed" });
});

// Runs before the private routes: lets the request through only if it carries the id of an active session.
const requireSession = (req: Request, res: Response<MessageResponse>, next: NextFunction): void => {
  const sessionId = req.get("x-session-id");
  if (!sessionId) {
    res.status(401).json({ message: "Not logged in." });
    return;
  }

  findActiveSession(sessionId)
    .then(async (session) => {
      if (!session) {
        res.status(401).json({ message: "Session expired or revoked." });
        return;
      }
      await touchSession(session.sessionId);
      res.locals.session = session; // the handlers after this one can read who is calling
      next();
    })
    .catch(next);
};

// GET /api/users   header: X-Session-Id
app.get(
  "/api/users",
  requireSession,
  handle<unknown, UsersResponse>(async (_req, res) => {
    res.json({ data: await listUsers() });
  }),
);

// any other /api route
app.use("/api", (_req: Request, res: Response<MessageResponse>) => {
  res.status(404).json({ message: "Route not found" });
});

// anything that went wrong unexpectedly (a database error, for example): log the details, tell the client nothing
app.use((error: unknown, _req: Request, res: Response<MessageResponse>, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
});

// Fail at start-up, with a clear message, if the database cannot be reached.
await pool.query("SELECT 1");
console.log("Connected to Postgres");

const port = 5003;
app.listen(port, () => console.log(`JWT example API on http://localhost:${port}`));
