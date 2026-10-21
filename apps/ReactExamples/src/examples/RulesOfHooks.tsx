import { Component, useState, type ReactNode } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";

// ---------------------------------------------------------------------------------------------
// The rule: call hooks in the SAME ORDER on every render, so never inside an if, a loop or after a return.
//
// Why? React does not know your hooks by name. It keeps a list for the component and hands out the
// entries by position: the first hook call gets entry 1, the second gets entry 2. If a render calls
// fewer or more hooks than the last one, the list no longer matches and React throws.
// ---------------------------------------------------------------------------------------------

// BROKEN. The second hook is only called when `show` is true.
//   show = true  -> 2 hooks (age, nickname)
//   show = false -> 1 hook  (age)
function Broken({ show }: { show: boolean }) {
  const [age] = useState(30); // hook 1: always called
  if (show) {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- broken on purpose
    const [nickname] = useState("Ana"); // hook 2: only sometimes. This is the mistake.
    return (
      <p>
        {nickname}, age {age}
      </p>
    );
  }
  return <p>age {age}</p>;
}

// FIXED. Both hooks are always called. The condition only decides what to show.
function Fixed({ show }: { show: boolean }) {
  const [age] = useState(30);
  const [nickname] = useState("Ana"); // always called
  return (
    <p>
      {show ? `${nickname}, ` : ""}age {age}
    </p>
  );
}

// React throws while rendering Broken. This boundary catches it so the page stays alive and we can read
// the message. (A boundary must be a class: see the Error boundaries example.)
class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="space-y-2 rounded-md border border-red-300 bg-red-50 p-3 text-sm">
        <p className="font-mono text-red-800">{this.state.error.message}</p>
        <button className={btn} onClick={() => this.setState({ error: null })}>
          Try again
        </button>
      </div>
    );
  }
}

export function RulesOfHooks() {
  const [show, setShow] = useState(true);
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Press the button. The broken component called 2 hooks on the first render and 1 on the next, so React cannot match its list and throws.
      </p>
      <div className="flex items-center gap-3">
        <button className={btn} onClick={() => setShow((s) => !s)}>
          Switch show
        </button>
        <span className="text-sm">
          show = <b>{String(show)}</b>
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-md border border-red-200 p-3">
          <p className="text-xs font-semibold uppercase text-red-600">Broken: hook inside an if</p>
          <Boundary>
            <Broken show={show} />
          </Boundary>
        </div>
        <div className="space-y-2 rounded-md border border-green-200 p-3">
          <p className="text-xs font-semibold uppercase text-green-700">Fixed: always call the hook</p>
          <Fixed show={show} />
        </div>
      </div>
      <p className="text-sm text-slate-600">
        After the error press "Try again" and switch once more: now the broken component goes from 1 hook to 2 and React says "Rendered more hooks than during the previous render".
      </p>
    </div>
  );
}
