// "Log in with Google" against a FAKE Google: only the two requests to Google are answered here.
import { createHash, generateKeyPairSync, type KeyObject } from "node:crypto";
import jwt from "jsonwebtoken";
import request from "supertest";
import { app, auditOf, createUser, prisma, resetDatabase } from "./helpers.js";

const WEB = "http://localhost:3000";
const google = generateKeyPairSync("rsa", { modulusLength: 2048 });
const attacker = generateKeyPairSync("rsa", { modulusLength: 2048 });
const publicJwk = { ...google.publicKey.export({ format: "jwk" }), kid: "k1" };

type Claims = Record<string, unknown>;
let answer: { claims: Claims; key: KeyObject; challenge: string; nonce: string };

beforeEach(async () => {
  await resetDatabase();
  jest.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = String(input);
    if (url === "https://www.googleapis.com/oauth2/v3/certs") return Response.json({ keys: [publicJwk] });
    if (url !== "https://oauth2.googleapis.com/token") throw new Error(`Unexpected request to ${url}`);
    // Google checks PKCE, the client secret and the redirect address before it gives out a token.
    const body = init!.body as URLSearchParams;
    const challenge = createHash("sha256").update(body.get("code_verifier")!).digest("base64url");
    const valid =
      challenge === answer.challenge && body.get("client_secret") === "test-secret" &&
      body.get("redirect_uri") === `${WEB}/api/v1/auth/google/callback`;
    if (!valid) return Response.json({ error: "invalid_grant" }, { status: 400 });
    const claims = { iss: "https://accounts.google.com", aud: "test-client", nonce: answer.nonce, exp: Math.floor(Date.now() / 1000) + 300, ...answer.claims };
    return Response.json({ id_token: jwt.sign(claims, answer.key, { algorithm: "RS256", keyid: "k1" }) });
  });
});

interface Attempt { claims: Claims; key?: KeyObject; next?: string; state?: string; query?: string; dropCookie?: boolean }

/** Both halves of a login: leave for Google, then come back with a code. */
async function logInWithGoogle(attempt: Attempt) {
  const started = await request(app).get("/api/v1/auth/google").query(attempt.next ? { next: attempt.next } : {});
  const toGoogle = new URL(started.headers.location!);
  const loginCookie = (started.headers["set-cookie"] as unknown as string[])[0]!;
  answer = {
    claims: attempt.claims,
    key: attempt.key ?? google.privateKey,
    challenge: toGoogle.searchParams.get("code_challenge")!,
    nonce: toGoogle.searchParams.get("nonce")!,
  };
  const state = attempt.state ?? toGoogle.searchParams.get("state")!;
  const callback = request(app).get(`/api/v1/auth/google/callback?${attempt.query ?? "code=abc"}&state=${state}`);
  const back = await (attempt.dropCookie ? callback : callback.set("Cookie", loginCookie.split(";")[0]!));
  const set = (back.headers["set-cookie"] as unknown as string[] | undefined) ?? [];
  return { toGoogle, loginCookie, location: back.headers.location!, session: set.filter((c) => /^(access|refresh)_token=[^;]/.test(c)) };
}
const claims = (email: string, sub = `sub-${email}`, extra: Claims = {}) => ({ email, sub, email_verified: true, ...extra });
const me = (session: string[]) => request(app).get("/api/v1/auth/me").set("Cookie", session.map((c) => c.split(";")[0]!));

describe("start", () => {
  it("says that Google login is available", async () => {
    expect((await request(app).get("/api/v1/auth/providers")).body.data).toEqual({ google: true });
  });

  it("sends the browser to Google with state, nonce and PKCE, and no secret", async () => {
    const { toGoogle, loginCookie } = await logInWithGoogle({ claims: claims("a@gmail.com") });

    expect(Object.fromEntries(toGoogle.searchParams)).toMatchObject({
      response_type: "code", code_challenge_method: "S256", scope: "openid email profile", client_id: "test-client",
    });
    expect(toGoogle.href).not.toContain("test-secret");
    expect(loginCookie).toMatch(/Path=\/api\/v1\/auth\/google;.*HttpOnly; SameSite=Lax/);
  });
});

describe("signing up", () => {
  it("gives an unknown Gmail user a read-only MEMBER account", async () => {
    const result = await logInWithGoogle({ claims: claims("new@gmail.com", "s1", { name: "New Person" }) });

    expect(result.location).toBe(`${WEB}/admin`);
    expect((await me(result.session)).body.data.user).toMatchObject({
      role: "MEMBER", name: "New Person",
      permissions: ["admin.access", "category.view", "entry.view", "section.view", "tag.view"],
    });
    expect(await auditOf("auth.google_signup")).toHaveLength(1);
  });

  it("reuses the account next time and falls back to the email for the name", async () => {
    await logInWithGoogle({ claims: claims("plain@gmail.com") });
    await logInWithGoogle({ claims: claims("plain@gmail.com") });

    expect(await prisma.user.findMany()).toMatchObject([{ email: "plain@gmail.com", name: "plain" }]);
  });

  it.each([
    ["an unverified email", claims("u@gmail.com", "s", { email_verified: false })],
    ["an address Google does not manage", claims("u@example.test")],
  ])("creates nothing for %s", async (_what, who) => {
    const result = await logInWithGoogle({ claims: who });

    expect(result.location).toBe(`${WEB}/login?error=google_not_allowed`);
    expect(result.session).toEqual([]);
    expect(await prisma.user.count()).toBe(0);
  });
});

describe("existing accounts", () => {
  it("links by email once, then recognises the person by Google's id", async () => {
    const user = await createUser({ role: "EDITOR", email: "staff@gmail.com" });

    const first = await logInWithGoogle({ claims: claims("staff@gmail.com", "google-1"), next: "/admin/users?page=2" });
    const renamed = await logInWithGoogle({ claims: claims("renamed@gmail.com", "google-1") });

    expect(first.location).toBe(`${WEB}/admin/users?page=2`);
    expect((await me(renamed.session)).body.data.user).toMatchObject({ id: user.id, role: "EDITOR" });
    expect(await prisma.user.count()).toBe(1);
    expect(await auditOf("auth.google_linked")).toHaveLength(1);
  });

  it("links a Google Workspace address", async () => {
    await createUser({ role: "EDITOR", email: "staff@company.test" });
    const result = await logInWithGoogle({ claims: claims("staff@company.test", "w1", { hd: "company.test" }) });
    expect(result.location).toBe(`${WEB}/admin`);
  });

  it("does not hand the account to a second Google account with the same email", async () => {
    await createUser({ email: "staff@gmail.com" });
    await logInWithGoogle({ claims: claims("staff@gmail.com", "google-1") });
    const result = await logInWithGoogle({ claims: claims("staff@gmail.com", "google-2") });
    expect(result.location).toBe(`${WEB}/login?error=google_not_allowed`);
  });

  it("refuses a disabled account, linked or not", async () => {
    await createUser({ email: "off@gmail.com", status: "DISABLED" });
    expect((await logInWithGoogle({ claims: claims("off@gmail.com") })).session).toEqual([]);

    const user = await createUser({ email: "later@gmail.com" });
    await logInWithGoogle({ claims: claims("later@gmail.com") });
    await prisma.user.update({ where: { id: user.id }, data: { status: "DISABLED" } });
    expect((await logInWithGoogle({ claims: claims("later@gmail.com") })).session).toEqual([]);
  });
});

describe("attacks and failures", () => {
  const good = claims("staff@gmail.com");
  const past = Math.floor(Date.now() / 1000) - 60;

  it.each<[string, Attempt, string]>([
    ["a forged signature", { claims: good, key: attacker.privateKey }, "failed"],
    ["a token for another app", { claims: { ...good, aud: "someone-else" } }, "failed"],
    ["the wrong issuer", { claims: { ...good, iss: "https://evil.test" } }, "failed"],
    ["an expired token", { claims: { ...good, exp: past } }, "failed"],
    ["a replayed token (wrong nonce)", { claims: { ...good, nonce: "old" } }, "failed"],
    ["a forged state", { claims: good, state: "forged" }, "failed"],
    ["no login cookie", { claims: good, dropCookie: true }, "failed"],
    ["no code", { claims: good, query: "x=1" }, "failed"],
    ["the person pressing cancel", { claims: good, query: "error=access_denied" }, "cancelled"],
  ])("refuses %s", async (_what, attempt, code) => {
    await createUser({ email: "staff@gmail.com" });

    const result = await logInWithGoogle(attempt);

    expect(result.location).toBe(`${WEB}/login?error=google_${code}`);
    expect(result.session).toEqual([]);
    expect((await prisma.user.findFirstOrThrow()).googleSubject).toBeNull();
    expect(await auditOf("auth.google_login_failed")).toHaveLength(1);
  });

  it.each(["https://evil.test/x", "//evil.test", "/\\evil.test", "/\t/evil.test"])("never redirects to another site: next=%j", async (next) => {
    const result = await logInWithGoogle({ claims: good, next });
    expect(result.location).toBe(`${WEB}/admin`);
  });
});
