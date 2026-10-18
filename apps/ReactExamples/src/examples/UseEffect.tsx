import { memo, StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { UseEffectChild1 } from "./UseEffectChild1";



export function UseEffect() {
  const [users, setUsers] = useState([]);
  const [count, setCount] = useState(0);
  const fetchUsers = async function() {
    const usersRes = await fetch("https://jsonplaceholder.typicode.com/users");
    const usersData = await usersRes.json();
    console.log(usersData);
    //setUsers(usersData);
  };
  useEffect(() => {
    fetchUsers();
    return () => {
      console.log("Cleanup function called: ", count);
    }
  }, [count]);

  console.log("UseEffect render", count);
  return (
    <div className="grid gap-4 ">
      <label className="w-16 rounded-md border px-2 py-1 text-sm">{count}</label>
      <button className="rounded-md bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-500" onClick={() => setCount(count + 1)}>
        ++
      </button>
      <p className="text-sm text-slate-600">Click "Fetch Users" repeatedly: the render count stops growing.</p>
      <UseEffectChild1 />
      <div className="grid gap-4">
        {users.map((user: { id: number; name: string; email: string }) => (
          <div key={user.id} className="rounded-lg border  border-slate-200 p-4 shadow-sm">
            <h3 className="font-semibold">{user.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{user.email}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
