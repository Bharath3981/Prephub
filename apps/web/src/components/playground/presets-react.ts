import type { Preset } from "./presets";

/**
 * React starter programs. Each one exports a component as the default export; the playground renders it in the
 * Preview pane. `console.log` calls inside the component show up in the Console pane.
 */
export const REACT_PRESETS: Preset[] = [
  {
    id: "react-state",
    lang: "react",
    group: "React basics",
    title: "1. State: a counter",
    code: `import { useState } from "react";

// Export a component as the default export: it is rendered in the Preview pane.
export default function App() {
  const [count, setCount] = useState(0);
  console.log("render, count =", count);   // runs on every render

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>+1</button>{" "}
      <button onClick={() => setCount((c) => c - 1)}>-1</button>{" "}
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`,
  },
  {
    id: "react-controlled-input",
    lang: "react",
    group: "React basics",
    title: "2. Controlled input",
    code: `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [shout, setShout] = useState(false);

  const greeting = name ? "Hello, " + name + "!" : "Type your name";

  return (
    <div>
      {/* value comes from state, onChange writes back to state: React is the single source of truth */}
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <label style={{ marginLeft: 12 }}>
        <input type="checkbox" checked={shout} onChange={(e) => setShout(e.target.checked)} /> shout
      </label>
      <p>{shout ? greeting.toUpperCase() : greeting}</p>
    </div>
  );
}
`,
  },
  {
    id: "react-effect-cleanup",
    lang: "react",
    group: "React basics",
    title: "3. useEffect: a timer with cleanup",
    code: `import { useEffect, useState } from "react";

function Clock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    console.log("effect: start the timer");
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      console.log("cleanup: stop the timer");   // runs when Clock is removed
      clearInterval(id);
    };
  }, []);                                        // [] = run once, after the first render

  return <p>Seconds on screen: {seconds}</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(!show)}>{show ? "Unmount" : "Mount"} the clock</button>
      {show && <Clock />}
    </div>
  );
}
`,
  },
  {
    id: "react-list-keys",
    lang: "react",
    group: "React basics",
    title: "4. Lists, keys and filtering",
    code: `import { useState } from "react";

const PEOPLE = [
  { id: 1, name: "Asha", city: "Pune" },
  { id: 2, name: "Ravi", city: "Delhi" },
  { id: 3, name: "Meera", city: "Pune" },
  { id: 4, name: "Kiran", city: "Chennai" },
];

export default function App() {
  const [city, setCity] = useState("All");
  const cities = ["All", ...new Set(PEOPLE.map((p) => p.city))];
  const visible = city === "All" ? PEOPLE : PEOPLE.filter((p) => p.city === city);

  return (
    <div>
      {cities.map((c) => (
        <button key={c} onClick={() => setCity(c)} style={{ marginRight: 6, fontWeight: c === city ? "bold" : "normal" }}>
          {c}
        </button>
      ))}
      <ul>
        {/* key: a stable id, not the array index, so React can match items between renders */}
        {visible.map((p) => (
          <li key={p.id}>{p.name} ({p.city})</li>
        ))}
      </ul>
    </div>
  );
}
`,
  },
  {
    id: "react-reducer",
    lang: "react",
    group: "React hooks",
    title: "5. useReducer: a todo list",
    code: `import { useReducer, useState } from "react";

function reducer(todos, action) {
  switch (action.type) {
    case "add":
      return [...todos, { id: Date.now(), text: action.text, done: false }];
    case "toggle":
      return todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "remove":
      return todos.filter((t) => t.id !== action.id);
    default:
      return todos;
  }
}

export default function App() {
  const [todos, dispatch] = useReducer(reducer, [{ id: 1, text: "Learn useReducer", done: false }]);
  const [text, setText] = useState("");

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: "add", text });
    setText("");
  }

  return (
    <div>
      <form onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New todo" />{" "}
        <button>Add</button>
      </form>
      <ul>
        {todos.map((t) => (
          <li key={t.id}>
            <span onClick={() => dispatch({ type: "toggle", id: t.id })} style={{ cursor: "pointer", textDecoration: t.done ? "line-through" : "none" }}>
              {t.text}
            </span>{" "}
            <button onClick={() => dispatch({ type: "remove", id: t.id })}>x</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
  },
  {
    id: "react-custom-hook",
    lang: "react",
    group: "React hooks",
    title: "6. A custom hook",
    code: `import { useState } from "react";

// A custom hook is a function whose name starts with "use" and that calls other hooks.
// Each component that calls it gets its OWN state.
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn((v) => !v);
  return [on, toggle];
}

function Switch({ label }) {
  const [on, toggle] = useToggle();
  return (
    <p>
      {label}: <button onClick={toggle}>{on ? "ON" : "OFF"}</button>
    </p>
  );
}

export default function App() {
  return (
    <div>
      <Switch label="Wi-Fi" />
      <Switch label="Bluetooth" />
    </div>
  );
}
`,
  },
  {
    id: "react-context",
    lang: "react",
    group: "React hooks",
    title: "7. Context: share a value without props",
    code: `import { createContext, useContext, useState } from "react";

const ThemeContext = createContext("light");

function Card() {
  const theme = useContext(ThemeContext);          // read the nearest Provider's value
  const dark = theme === "dark";
  return (
    <div style={{ padding: 12, borderRadius: 8, background: dark ? "#222" : "#eee", color: dark ? "#fff" : "#000" }}>
      This card uses the {theme} theme.
    </div>
  );
}

function Page() {
  return <Card />;                                 // no theme prop passed down
}

export default function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={theme}>
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>Switch theme</button>
      <Page />
    </ThemeContext.Provider>
  );
}
`,
  },
];
