import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";
import { PageHeader } from "@/components/ui";
import { safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Login({ searchParams }: Props) {
  const { next } = await searchParams; // was: router.query.next
  return (
    <div className="card mx-auto max-w-sm">
      <PageHeader title="Log in">Practice login: type asha or ravi. There is no password.</PageHeader>
      <LoginForm next={safeNext(next)} />
    </div>
  );
}
