import { useAuth } from "../AuthContext";
import { card } from "../ui";
import { RenderBadge } from "./RenderBadge";

/**
 * Reads the AUTH context only. Switch the theme and its badge does not move: it does not read the theme context.
 * Sign in and it renders again. Notice that it needs no props: it asks the context who the user is.
 */
export function Profile() {
  const { state } = useAuth();
  return (
    <section className={card}>
      <h4 className="font-semibold">
        Profile <RenderBadge />
      </h4>
      {state.status === "authenticated" ? (
        <p className="text-sm">
          Welcome back, <b>{state.user.name}</b>. Your role is <b>{state.user.role}</b>.
        </p>
      ) : (
        <p className="text-sm opacity-80">{state.status === "loading" ? "Signing in..." : "You are not signed in."}</p>
      )}
    </section>
  );
}
