/**
 * Creates the database named in DATABASE_URL if it does not exist yet. Prisma's `migrate deploy` only
 * builds tables inside a database that already exists, so `yarn db:deploy` runs this first.
 *
 * It connects to the server's maintenance database ("postgres") with the same user, so that user
 * needs the CREATEDB privilege (or an administrator must create the database).
 */
import { PrismaClient } from "@prisma/client";

const raw = process.env.DATABASE_URL;
if (!raw) {
  console.error("DATABASE_URL is not set (check apps/api/.env).");
  process.exit(1);
}

const url = new URL(raw);
const name = decodeURIComponent(url.pathname.replace(/^\//, ""));
if (!name) {
  console.error("DATABASE_URL has no database name.");
  process.exit(1);
}

url.pathname = "/postgres";
url.search = ""; // drop ?schema=... : a Prisma option, not a server setting
const admin = new PrismaClient({ datasources: { db: { url: url.toString() } } });

try {
  const found = await admin.$queryRaw<{ datname: string }[]>`SELECT datname FROM pg_database WHERE datname = ${name}`;
  if (found.length > 0) {
    console.log(`Database "${name}" already exists.`);
  } else {
    // An identifier cannot be a bound parameter, so it is quoted and escaped by hand.
    await admin.$executeRawUnsafe(`CREATE DATABASE "${name.replaceAll('"', '""')}"`);
    console.log(`Created database "${name}".`);
  }
} catch (err) {
  console.error(`Could not create database "${name}": ${(err as Error).message.split("\n").filter(Boolean).pop()}`);
  console.error(`Create it yourself, for example:  CREATE DATABASE "${name}" OWNER <user>;`);
  process.exitCode = 1;
} finally {
  await admin.$disconnect();
}
