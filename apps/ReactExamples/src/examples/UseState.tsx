import { useEffect, useRef, useState } from "react";

const btn = "rounded-md border px-3 py-1.5 text-sm hover:bg-slate-100";
const card = "space-y-3 rounded-lg border border-slate-200 p-4";

// 1. Updater function: setCount(count + 1) x3 reads the same stale `count`; setCount(c => c + 1) x3 chains.
function Updater() {
  const [count, setCount] = useState(0);
  return (
    <section className={card}>
      <h2 className="font-semibold">1. Value vs updater function</h2>
      <p className="text-3xl font-bold tabular-nums">{count}</p>
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            setCount(count + 1); // all three calls use the same `count` from this render
            setCount(count + 1);
            setCount(count + 1);
          }}
        >
          +3 with value (adds 1)
        </button>
        <button
          className={btn}
          onClick={() => {
            setCount((c) => c + 1); // each call receives the latest queued value
            setCount((c) => c + 1);
            setCount((c) => c + 1);
          }}
        >
          +3 with updater (adds 3)
        </button>
        <button className={btn} onClick={() => setCount(0)}>Reset</button>
      </div>
    </section>
  );
}

// 2. Objects: state is replaced, not merged. Mutating the same object does not re-render.
function ObjectState() {
  const [user, setUser] = useState({ name: "Asha", age: 30 });
  return (
    <section className={card}>
      <h2 className="font-semibold">2. Objects: copy, do not mutate</h2>
      <p className="font-mono text-sm">{JSON.stringify(user)}</p>
      <div className="flex flex-wrap gap-2">
        <button
          className={btn}
          onClick={() => {
            user.age += 1; // mutation: same reference, React bails out, screen does not change
          }}
        >
          Mutate age (nothing happens)
        </button>
        <button className={btn} onClick={() => setUser({ ...user, age: user.age + 1 })}>
          Copy age +1 (works)
        </button>
        <button className={btn} onClick={() => setUser({ age: 99 } as typeof user)}>
          Replace without spread (name lost)
        </button>
      </div>
      <p className="text-sm text-slate-600">After mutating, click "Copy age +1": the hidden mutation shows up.</p>
    </section>
  );
}

// 3. Lazy initial state: a function argument runs only on the first render.
function expensiveInit(log: () => void) {
  log();
  return 42;
}
function Lazy() {
  const eager = useRef(0);
  const lazy = useRef(0);
  const [, force] = useState(0);
  const [a] = useState(expensiveInit(() => eager.current++)); // runs on EVERY render
  const [b] = useState(() => expensiveInit(() => lazy.current++)); // runs once
  return (
    <section className={card}>
      <h2 className="font-semibold">3. Lazy initial state</h2>
      <p className="text-sm">
        <code>useState(init())</code> ran <b>{eager.current}</b> times; <code>useState(() =&gt; init())</code> ran <b>{lazy.current}</b> time(s).
        Values: {a}, {b}.
      </p>
      <button className={btn} onClick={() => force((n) => n + 1)}>Re-render</button>
      <p className="text-sm text-slate-600">Strict Mode in development doubles the counts.</p>
    </section>
  );
}

// 4. Setting an Object.is-equal value bails out of the re-render.
function BailOut() {
  const [n, setN] = useState(0);
  const renders = useRef(0);
  renders.current += 1;
  return (
    <section className={card}>
      <h2 className="font-semibold">4. Same value, no re-render</h2>
      <p className="text-sm">
        n = <b>{n}</b>, rendered <b>{renders.current}</b> times.
      </p>
      <div className="flex gap-2">
        <button className={btn} onClick={() => setN(5)}>Set to 5</button>
        <button className={btn} onClick={() => setN(0)}>Set to 0</button>
      </div>
      <p className="text-sm text-slate-600">Click "Set to 5" repeatedly: the render count stops growing.</p>
    </section>
  );
}

export function UseState() {
  const [count, setCount] = useState(0);
  const [users, setUsers] = useState([{ name: "Asha" }, { name: "Bala" }]);
  const [user, setUser] = useState({ name: "Asha", age: 30, lastName: "Kumar", address: {
    village: "Village",
    city: "City",
    state: "State",
    country: "Country",
    pin: "123456"
  }});
//   useEffect(() => {
//   const id = setInterval(() => setCount(count => count + 1), 1000);
//   return () => clearInterval(id);
// }, []);
  const setState = function () {
     setCount(count + 1);
  console.log(count);                          // ?
  setTimeout(function() { setCount(count => count + 1); }, 3000); 
  }

  const updateUsers = function () {
    let newUsers = [...users];
    newUsers[0].name = "Asha Updated";
    setUsers(newUsers);
  };

  function updateVillage() {
    // let newUser = { ...user };
    // newUser.address.village = "New Village";
    // setUser(newUser);

    setUser({...user, address:{...user.address, village: "New Village" }});
  };

  return (
    <div className="grid gap-4 ">
      <div className="flex gap-2">
        <input className="w-16 rounded-md border px-2 py-1 text-sm" type="number" value={count} />
        <button className={btn} onClick={setState}>++</button>
      </div>
      <div className="flex gap-2">
        {users.map((user, index) => (
          <input key={index} className="w-32 rounded-md border px-2 py-1 text-sm" value={user.name} />
        ))}
        <button className={btn} onClick={updateUsers}>
          Update state
        </button>
      </div>
      <div className="flex gap-2">
        <label className="space-y-1 text-sm">Name
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
        </label>
        <label className="space-y-1 text-sm">Last Name
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.lastName} onChange={(e) => setUser({ ...user, lastName: e.target.value })} />
        </label>
        <label className="space-y-1 text-sm">Age
          <input className="w-16 rounded-md border px-2 py-1 text-sm" type="number" value={user.age} onChange={(e) => setUser({ ...user, age: Number(e.target.value) })} />
        </label>
      </div>
      <div className="flex gap-2">
        <label className="space-y-1 text-sm">Village
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.address.village} onChange={(e) => setUser({ ...user, address: { ...user.address, village: e.target.value } })} />
        </label>
        <label className="space-y-1 text-sm">City
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.address.city} onChange={(e) => setUser({ ...user, address: { ...user.address, city: e.target.value } })} />
        </label>
        <label className="space-y-1 text-sm">State
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.address.state} onChange={(e) => setUser({ ...user, address: { ...user.address, state: e.target.value } })} />
        </label>
        <label className="space-y-1 text-sm">Country
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.address.country} onChange={(e) => setUser({ ...user, address: { ...user.address, country: e.target.value } })} />
        </label>
        <label className="space-y-1 text-sm">PIN
          <input className="w-32 rounded-md border px-2 py-1 text-sm" value={user.address.pin} onChange={(e) => setUser({ ...user, address: { ...user.address, pin: e.target.value } })} />
        </label>
      </div>
      <div className="flex gap-2">
        <button className={btn} onClick={updateVillage}>
          Update Village
        </button>
        <button className={btn} onClick={() => setUser({ ...user, address: { ...user.address, city: "New City" } })}>
          Update City
        </button>
        </div>
      {/* <Updater />
      <ObjectState />
      <Lazy />
      <BailOut /> */}
    </div>
  );
}
