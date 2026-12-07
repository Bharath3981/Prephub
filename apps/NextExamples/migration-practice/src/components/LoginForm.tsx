"use client";
import { useActionState } from "react";
import { loginAction } from "@/app/actions";
import { Spinner } from "@/components/ui";

// was: onSubmit + fetch + useState for error and pending. useActionState gives state and pending for free.
export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, { message: "" });
  return (
    <>
      <form action={action} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <input className="input" name="user" placeholder="User name" aria-label="User name" required />
        <button className="btn w-full" disabled={pending}>
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>
      {pending && <div className="mt-3"><Spinner label="Checking..." /></div>}
      {state.message && <p role="alert" className="mt-3 text-sm text-red-700">{state.message}</p>}
    </>
  );
}
