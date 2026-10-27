import { useState, type ComponentType } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const section = "space-y-3 rounded-lg border border-slate-200 p-4";

// ---------------------------------------------------------------------------------------------
// A HIGHER-ORDER COMPONENT (HOC) is a FUNCTION that takes a component and returns a NEW component with extra behaviour.
//
//     const EnhancedComponent = withSomething(Component);
//
// The new component wraps the original: it does its extra work, then renders the original with the props it needs.
// Here the extra behaviour is a loading state: while `isLoading` is true it shows "Loading..." instead of the original component.
// ---------------------------------------------------------------------------------------------
function withLoading<P extends object>(Component: ComponentType<P>) {
  // `P & { isLoading: boolean }`: the new component takes everything the original takes, plus `isLoading`.
  function WithLoading({ isLoading, ...props }: P & { isLoading: boolean }) {
    if (isLoading) return <p className="text-sm text-slate-500">Loading...</p>;
    // The original component never sees `isLoading`: it gets only its own props.
    return <Component {...(props as unknown as P)} />;
  }
  // A readable name in React DevTools: withLoading(UserList) instead of "WithLoading".
  WithLoading.displayName = `withLoading(${Component.displayName ?? Component.name})`;
  return WithLoading;
}

// ---------------------------------------------------------------------------------------------
// The ORIGINAL component. It knows nothing about loading: it just draws the users it is given.
// ---------------------------------------------------------------------------------------------
function UserList({ users }: { users: string[] }) {
  return (
    <ul className="list-disc pl-5 text-sm">
      {users.map((user) => (
        <li key={user}>{user}</li>
      ))}
    </ul>
  );
}

// The ENHANCED component, made ONCE, outside any component. (Calling withLoading inside a component would create a brand new
// component type on every render, and React would throw away and rebuild everything below it each time.)
const UserListWithLoading = withLoading(UserList);

export function HigherOrderComponent() {
  const [isLoading, setIsLoading] = useState(true);
  const users = ["Asha", "Ravi", "Meera"];

  return (
    <div className="grid gap-4">
      <p className="text-sm text-slate-600">
        <code>withLoading(UserList)</code> takes the <code>UserList</code> component and returns a new component that also understands <code>isLoading</code>. Press the button and compare the two cards.
      </p>
      <button className={btn} onClick={() => setIsLoading((value) => !value)}>
        {isLoading ? "Finish loading" : "Start loading"} (isLoading = {String(isLoading)})
      </button>

      <div className="grid gap-4 md:grid-cols-2">
        <section className={section}>
          <h2 className="font-semibold">1. The original component</h2>
          <UserList users={users} />
          <p className="text-xs text-slate-500">It has no loading state: it always shows the list.</p>
        </section>

        <section className={section}>
          <h2 className="font-semibold">2. The same component through the HOC</h2>
          <UserListWithLoading users={users} isLoading={isLoading} />
          <p className="text-xs text-slate-500">The HOC shows "Loading..." while isLoading is true, then renders UserList.</p>
        </section>
      </div>
    </div>
  );
}
