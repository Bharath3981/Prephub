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
    <>
      <h1>Log in</h1>
      <p>Practice login: type asha or ravi. There is no password.</p>
      <form onSubmit={onSubmit}>
        <input name="user" placeholder="User name" required /> <button disabled={pending}>Log in</button>
      </form>
      {error && <p className="error">{error}</p>}
    </>
  );
}
