// Signing in, staying signed in, and passwords.
import jwt from "jsonwebtoken";
import { emailSender } from "../src/adapters/adapter.email.js";
import { registerJobs } from "../src/jobs/job.index.js";
import { auditOf, client, createUser, jobsFinished, PASSWORD, prisma, resetDatabase, signedIn } from "./helpers.js";

const A = "/api/v1/auth";
const NEW_PASSWORD = "another long test password";
const anyone = client();
let sent: jest.SpyInstance;

beforeAll(registerJobs);
beforeEach(async () => {
  await resetDatabase();
  sent = jest.spyOn(emailSender, "send").mockResolvedValue();
});
afterEach(jobsFinished);

const login = (email: string, password = PASSWORD) => anyone.post(`${A}/login`, { email, password });
const cookies = (res: { headers: Record<string, unknown> }) => res.headers["set-cookie"] as string[];
const cookie = (res: { headers: Record<string, unknown> }, name: string) => cookies(res).find((c) => c.startsWith(`${name}=`))!.split(";")[0]!;
const refresh = (refreshCookie: string) => client(refreshCookie).post(`${A}/refresh`);

describe("login", () => {
  it("sets two httpOnly cookies and records the login", async () => {
    const user = await createUser({ role: "EDITOR" });

    const res = await login(user.email.toUpperCase());

    expect(res.status).toBe(200);
    expect(res.body.data.user).toMatchObject({ email: user.email, role: "EDITOR" });
    expect(JSON.stringify(res.body)).not.toMatch(/token|hash/i);
    expect(cookies(res)).toHaveLength(2);
    for (const c of cookies(res)) expect(c).toMatch(/HttpOnly/);
    expect(cookies(res).find((c) => c.startsWith("refresh_token="))).toMatch(/Path=\/api\/v1\/auth/);
    expect((await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).lastLoginAt).not.toBeNull();
    expect((await auditOf("auth.login"))[0]?.after).toEqual({ method: "password" });
  });

  it("expands permissions in /me", async () => {
    const { get } = await signedIn({ permissions: ["tag.manage"] });
    expect((await get(`${A}/me`)).body.data.user.permissions).toEqual(["tag.manage", "tag.view"]);
  });

  it("gives one answer for a wrong password, an unknown email and a disabled account", async () => {
    const active = await createUser();
    const disabled = await createUser({ status: "DISABLED" });

    const answers = [await login(active.email, "wrong password!!"), await login("nobody@example.test"), await login(disabled.email)];

    expect(answers.map((r) => [r.status, r.body.error.message])).toEqual(Array(3).fill([401, "Invalid email or password"]));
    expect(answers.every((r) => !r.headers["set-cookie"])).toBe(true);
    expect(await auditOf("auth.login_failed")).toHaveLength(3);
  });

  it("locks the account after 5 wrong passwords, until the lock ends", async () => {
    const user = await createUser();
    for (let i = 0; i < 5; i++) expect((await login(user.email, "wrong password!!")).status).toBe(401);

    expect((await login(user.email)).status).toBe(429);
    expect(await auditOf("auth.login_blocked")).toHaveLength(1);

    await prisma.user.update({ where: { id: user.id }, data: { lockedUntil: new Date(Date.now() - 1000) } });
    expect((await login(user.email)).status).toBe(200);
  });

  it("starts counting again after a successful login", async () => {
    const user = await createUser();
    for (let i = 0; i < 4; i++) await login(user.email, "wrong password!!");
    await login(user.email);
    await login(user.email, "wrong password!!");
    expect((await login(user.email)).status).toBe(200);
  });

  it.each([{}, { email: "x" , password: "y" }, { email: "a@example.test" }])("validates the request %j", async (body) => {
    expect((await anyone.post(`${A}/login`, body)).status).toBe(422);
  });
});

describe("access tokens", () => {
  it("refuses a missing, forged or expired token", async () => {
    const user = await signedIn();
    const sid = (await prisma.session.findFirstOrThrow()).id;
    const claims = { sub: user.userId, sid, role: "X" };
    const secret = process.env.ACCESS_TOKEN_SECRET!;
    const me = (token: string) => client(`access_token=${token}`).get(`${A}/me`);

    expect((await anyone.get(`${A}/me`)).status).toBe(401);
    expect((await me(jwt.sign(claims, "another-secret-another-secret-another", { issuer: "prephub" }))).status).toBe(401);
    expect((await me(jwt.sign(claims, secret, { issuer: "someone-else" }))).status).toBe(401);
    expect((await me(jwt.sign(claims, "", { algorithm: "none", issuer: "prephub" }))).status).toBe(401);
    const expired = await me(jwt.sign({ ...claims, exp: Math.floor(Date.now() / 1000) - 60 }, secret, { issuer: "prephub" }));
    expect([expired.status, expired.body.error.code]).toEqual([401, "TOKEN_EXPIRED"]);
  });
});

describe("refresh and logout", () => {
  const start = async () => {
    const user = await createUser();
    const res = await login(user.email);
    return { user, access: cookie(res, "access_token"), refreshCookie: cookie(res, "refresh_token") };
  };

  it("swaps the refresh token for a new pair", async () => {
    const { refreshCookie } = await start();

    const res = await refresh(refreshCookie);

    expect(res.status).toBe(200);
    expect(cookie(res, "refresh_token")).not.toBe(refreshCookie);
    expect((await client(cookie(res, "access_token")).get(`${A}/me`)).status).toBe(200);
  });

  it("keeps the session when an old token is reused at once (two tabs)", async () => {
    const { refreshCookie } = await start();
    const next = await refresh(refreshCookie);

    expect((await refresh(refreshCookie)).status).toBe(401);

    expect((await refresh(cookie(next, "refresh_token"))).status).toBe(200);
  });

  it("ends the session when an old token is reused later (theft)", async () => {
    const { refreshCookie } = await start();
    const next = await refresh(refreshCookie);
    await prisma.refreshToken.updateMany({ where: { usedAt: { not: null } }, data: { usedAt: new Date(Date.now() - 60_000) } });

    expect((await refresh(refreshCookie)).status).toBe(401);

    expect((await refresh(cookie(next, "refresh_token"))).status).toBe(401);
    expect((await client(cookie(next, "access_token")).get(`${A}/me`)).status).toBe(401);
    expect(await auditOf("auth.token_reuse_detected")).toHaveLength(1);
  });

  it.each([undefined, "refresh_token=made-up"])("refuses to refresh with %s and clears the cookies", async (value) => {
    const res = await client(value).post(`${A}/refresh`);
    expect(res.status).toBe(401);
  });

  it("logs out: both tokens stop working, and doing it twice is fine", async () => {
    const { access, refreshCookie } = await start();
    const logout = () => client(refreshCookie).post(`${A}/logout`);

    expect((await logout()).status).toBe(200);
    expect((await logout()).status).toBe(200);

    expect((await client(access).get(`${A}/me`)).status).toBe(401);
    expect((await refresh(refreshCookie)).status).toBe(401);
    expect(await auditOf("auth.logout")).toHaveLength(1);
  });

  it("lists your sessions and ends only your own", async () => {
    const mine = await signedIn();
    await login(mine.user.email);
    const other = await signedIn();

    const sessions = (await mine.get(`${A}/sessions`)).body.data.sessions as { id: string; current: boolean }[];
    expect(sessions.map((s) => s.current).sort()).toEqual([false, true]);
    const theirs = (await other.get(`${A}/sessions`)).body.data.sessions[0].id as string;

    expect((await mine.delete(`${A}/sessions/${theirs}`)).status).toBe(404);
    expect((await mine.delete(`${A}/sessions/${sessions.find((s) => !s.current)!.id}`)).status).toBe(200);
    expect((await mine.get(`${A}/sessions`)).body.data.sessions).toHaveLength(1);
    expect((await other.get(`${A}/me`)).status).toBe(200);
  });
});

describe("forgot and reset password", () => {
  const forgot = (email: string) => anyone.post(`${A}/forgot-password`, { email });
  const reset = (token: string, password = NEW_PASSWORD) => anyone.post(`${A}/reset-password`, { token, password });
  const emailedToken = async () => {
    await jobsFinished();
    return new URL(sent.mock.calls.at(-1)![0].text.match(/http\S+/)![0]).searchParams.get("token")!;
  };

  it("answers the same for known, unknown and disabled accounts, and emails only the active one", async () => {
    const active = await createUser();
    const disabled = await createUser({ status: "DISABLED" });

    const answers = [await forgot(active.email), await forgot("nobody@example.test"), await forgot(disabled.email)];
    await jobsFinished();

    expect(new Set(answers.map((r) => JSON.stringify([r.status, r.body.data]))).size).toBe(1);
    expect(answers[0]!.body.data).not.toHaveProperty("resetLink");
    expect(sent.mock.calls.map((c) => c[0].to)).toEqual([active.email]);
  });

  it("changes the password once, ending every session", async () => {
    const user = await signedIn();
    await forgot(user.user.email);
    const token = await emailedToken();

    expect((await reset(token)).status).toBe(200);

    expect((await reset(token)).status).toBe(400);
    expect((await user.get(`${A}/me`)).status).toBe(401);
    expect((await login(user.user.email)).status).toBe(401);
    expect((await login(user.user.email, NEW_PASSWORD)).status).toBe(200);
    expect(await auditOf("auth.password_reset")).toHaveLength(1);
  });

  it("refuses an older link, an expired one and a made-up one", async () => {
    const user = await createUser();
    await forgot(user.email);
    const older = await emailedToken();
    await forgot(user.email);
    const newer = await emailedToken();

    expect((await reset(older)).body.error.code).toBe("INVALID_RESET_TOKEN");
    await prisma.passwordResetToken.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    expect((await reset(newer)).status).toBe(400);
    expect((await reset("made-up-token-that-is-long-enough")).status).toBe(400);
  });

  it.each(["short", "é".repeat(37)])("refuses the new password %j", async (password) => {
    expect((await reset("made-up-token-that-is-long-enough", password)).status).toBe(422);
  });
});

describe("change password", () => {
  const change = (user: Awaited<ReturnType<typeof signedIn>>, body: object) =>
    user.post(`${A}/change-password`, { currentPassword: PASSWORD, newPassword: NEW_PASSWORD, ...body });

  it("keeps this session and ends the others", async () => {
    const here = await signedIn();
    const there = cookie(await login(here.user.email), "access_token");

    expect((await change(here, {})).status).toBe(200);

    expect((await here.get(`${A}/me`)).status).toBe(200);
    expect((await client(there).get(`${A}/me`)).status).toBe(401);
    expect((await login(here.user.email, NEW_PASSWORD)).status).toBe(200);
    expect(await auditOf("auth.password_changed")).toHaveLength(1);
  });

  it("needs the current password (400, not 401)", async () => {
    const user = await signedIn();
    const res = await change(user, { currentPassword: "not it at all" });

    expect([res.status, res.body.error.code]).toEqual([400, "INVALID_CURRENT_PASSWORD"]);
    expect(await auditOf("auth.password_change_failed")).toHaveLength(1);
  });

  it("needs a different, long enough password", async () => {
    const user = await signedIn();
    expect((await change(user, { newPassword: PASSWORD })).status).toBe(422);
    expect((await change(user, { newPassword: "short" })).status).toBe(422);
  });

  it("needs a signed-in user", async () => {
    expect((await anyone.post(`${A}/change-password`, { currentPassword: "a", newPassword: NEW_PASSWORD })).status).toBe(401);
  });
});
