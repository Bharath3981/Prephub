"use client"; // it shows the result of the action and a pending state

import { useActionState } from "react";
import { updateProfileAction, type ProfileState } from "@/app/auth-actions";

export function ProfileForm({ initialName }: { initialName: string }) {
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfileAction, null);

  return (
    <form action={formAction} style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <label htmlFor="name">Display name</label>
      <input id="name" name="name" defaultValue={initialName} maxLength={100} required style={{ padding: "4px 8px", border: "1px solid #ccc", borderRadius: 6 }} />
      <button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save"}
      </button>
      {state && "ok" in state && <small style={{ color: "#15803d" }}>Saved</small>}
      {state && "error" in state && <small style={{ color: "#b91c1c" }}>{state.error}</small>}
    </form>
  );
}
