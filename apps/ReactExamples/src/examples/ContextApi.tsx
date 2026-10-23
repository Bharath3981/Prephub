import { createContext, useContext, useState, type ReactNode } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

// ---------------------------------------------------------------------------------------------
// The problem: a value (who is logged in) is needed by a component far down the tree.
//   App -> Page -> Header -> UserBadge     (UserBadge needs the user, Page and Header do not)
// ---------------------------------------------------------------------------------------------

// ---------------------------------------------------------------------------------------------
// 1. WITHOUT context: "prop drilling". Page and Header must accept `user` and pass it on, only so
//    that UserBadge can reach it. Every component in the middle knows about data it does not use.
// ---------------------------------------------------------------------------------------------
function DrilledBadge({ user }: { user: string }) {
  return <span className="rounded bg-indigo-100 px-2 py-0.5 text-sm">{user}</span>;
}
function DrilledHeader({ user }: { user: string }) {
  return (
    <div className="flex items-center gap-2">
      <b>Header</b> <DrilledBadge user={user} />
    </div>
  );
}
function DrilledPage({ user }: { user: string }) {
  return <DrilledHeader user={user} />;
}

function WithoutContext() {
  const [user, setUser] = useState("Asha");
  return (
    <section className={section}>
      <h2 className="font-semibold">1. Without context: prop drilling</h2>
      <DrilledPage user={user} />
      <button className={btn} onClick={() => setUser(user === "Asha" ? "Ravi" : "Asha")}>
        Switch user
      </button>
      <p className="text-sm text-slate-600">
        <code>user</code> is passed through Page and Header, which never use it.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 2. WITH context. Three steps:
//    a) createContext          makes the "channel" (the argument is the value used when there is NO provider)
//    b) <Context.Provider>     puts a value on the channel for everything inside it
//    c) useContext(Context)    reads the value in any component below, at any depth
//
//    Page and Header no longer know about `user` at all.
// ---------------------------------------------------------------------------------------------
interface UserContextValue {
  user: string;
  switchUser: () => void;
}
const UserContext = createContext<UserContextValue | null>(null);

function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState("Asha");
  const value = { user, switchUser: () => setUser((current) => (current === "Asha" ? "Ravi" : "Asha")) };
  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/** A custom hook around useContext: callers get a typed value, and a clear error if the provider is missing. */
function useUser(): UserContextValue {
  const value = useContext(UserContext);
  if (!value) throw new Error("useUser must be used inside <UserProvider>");
  return value;
}

function Badge() {
  const { user } = useUser(); // reads straight from the context
  return <span className="rounded bg-emerald-100 px-2 py-0.5 text-sm">{user}</span>;
}
function SwitchButton() {
  const { switchUser } = useUser();
  return (
    <button className={btn} onClick={switchUser}>
      Switch user
    </button>
  );
}
function Header() {
  return (
    <div className="flex items-center gap-2">
      <b>Header</b> <Badge />
    </div>
  );
}
function Page() {
  return (
    <div className="space-y-2">
      <Header />
      <SwitchButton />
    </div>
  );
}

function WithContext() {
  return (
    <section className={section}>
      <h2 className="font-semibold">2. With context</h2>
      <UserProvider>
        <Page />
      </UserProvider>
      <p className="text-sm text-slate-600">
        <code>Page</code> and <code>Header</code> take no props. <code>Badge</code> and <code>SwitchButton</code> read the value with <code>useUser()</code>.
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
// 3. Two providers, two values: the nearest Provider above a component wins. Nothing is shared
//    between the two boxes, so switching the user in one does not change the other.
// ---------------------------------------------------------------------------------------------
function NearestProvider() {
  return (
    <section className={section}>
      <h2 className="font-semibold">3. The nearest provider wins</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {["Box A", "Box B"].map((name) => (
          <UserProvider key={name}>
            <div className="space-y-2 rounded-md border border-dashed border-slate-300 p-3">
              <b>{name}</b>
              <Badge />
              <SwitchButton />
            </div>
          </UserProvider>
        ))}
      </div>
      <p className="text-sm text-slate-600">Each box has its own provider, so each has its own user.</p>
    </section>
  );
}

// ---------------------------------------------------------------------------------------------
export function ContextApi() {
  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        Context lets a component read a value from a parent far above it, without passing props through every level in between. When the provider's value changes, every component that
        calls <code>useContext</code> for it renders again.
      </p>
      <WithoutContext />
      <WithContext />
      <NearestProvider />
    </div>
  );
}
