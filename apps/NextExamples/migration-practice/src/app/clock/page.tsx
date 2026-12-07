import type { Metadata } from "next";
import { connection } from "next/server";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Server time" };

// was: Clock.getInitialProps (server on a direct load, browser on navigation).
// A Server Component always runs on the server. connection() says "wait for a real request", so the time is not frozen at build.
export default async function Clock() {
  await connection();
  const time = new Date().toISOString();
  return (
    <>
      <PageHeader title="Server time" badge="Server Component">Reload, or come here by a link: it is always the server.</PageHeader>
      <div className="card max-w-md">
        <p className="text-2xl font-bold">{time}</p>
        <p className="text-slate-600">Fetched on the server</p>
      </div>
    </>
  );
}
