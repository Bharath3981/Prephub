import { PageHeader } from "@/components/ui";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { SESSION_COOKIE } from "@/lib/session";

export const getServerSideProps: GetServerSideProps<{ user: string }> = async ({ req }) => {
  const user = req.cookies[SESSION_COOKIE];
  if (!user) return { redirect: { destination: "/login?next=/account", permanent: false } };
  return { props: { user } };
};

export default function Account({ user }: { user: string }) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    await router.push("/login");
  }

  return (
    <div className="card max-w-md">
      <PageHeader title="Account" badge="Protected">Logged in as {user}</PageHeader>
      <button className="btn-secondary" onClick={logout}>Log out</button>
    </div>
  );
}
