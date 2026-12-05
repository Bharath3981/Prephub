import { PageHeader, Spinner } from "@/components/ui";
import { useRouter } from "next/router";
import { useState, type FormEvent } from "react";

// A form that posts to an API route. A candidate for a Server Action.
export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const user = new FormData(event.currentTarget).get("user");
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ user, next: router.query.next }),
    });
    const data = (await res.json()) as { next?: string; error?: string };
    setPending(false);
    if (!res.ok) return setError(data.error ?? "Login failed");
    await router.push(data.next!);
  }

  return (
    <div className="card mx-auto max-w-sm">
      <PageHeader title="Log in">Practice login: type asha or ravi. There is no password.</PageHeader>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="input" name="user" placeholder="User name" aria-label="User name" required />
        <button className="btn w-full" disabled={pending}>
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>
      {pending && <div className="mt-3"><Spinner label="Checking..." /></div>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </div>
  );
}
