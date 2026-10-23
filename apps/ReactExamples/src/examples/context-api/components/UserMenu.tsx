import { useState } from "react";
import { useAuth } from "../AuthContext";
import { USERS } from "../data";
import { btn } from "../ui";
import { RenderBadge } from "./RenderBadge";

/** Reads the AUTH context only: sign in as one of two pretend users, or sign out. */
export function UserMenu() {
  const { state, login, logout } = useAuth();
  const [pick, setPick] = useState(USERS[0].id);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {state.status === "authenticated" ? (
        <>
          <span className="text-sm">
            Signed in as <b>{state.user.name}</b>
          </span>
          <button className={btn} onClick={logout}>
            Sign out
          </button>
        </>
      ) : (
        <>
          <select value={pick} onChange={(event) => setPick(event.target.value)} className="rounded-md border border-slate-400/50 bg-transparent px-2 py-1.5 text-sm" aria-label="User">
            {USERS.map((user) => (
              <option key={user.id} value={user.id} className="text-slate-900">
                {user.name}
              </option>
            ))}
          </select>
          <button className={btn} disabled={state.status === "loading"} onClick={() => void login(USERS.find((user) => user.id === pick)!)}>
            {state.status === "loading" ? "Signing in..." : "Sign in"}
          </button>
        </>
      )}
      <RenderBadge />
    </div>
  );
}
