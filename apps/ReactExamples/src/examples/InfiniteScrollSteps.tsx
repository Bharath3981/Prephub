import { useEffect, useRef, useState } from "react";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

const limit = "https://jsonplaceholder.typicode.com/todos";
export function InfiniteScrollSteps() {
  const [rows, setRows] = useState<Todo[]>([]);
  const [error, setError] = useState<string>("");
  const sentinelRef = useRef(null);
  const page = useRef(0);

  const getTodos = async (page: number = 1, signal) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/todos?_page=${page}&_limit=20`, { signal });
      if (!res.ok) {
        setError("There is osme error");
        return;
      }
      const data = await res.json();
      setRows((oldRows) => {
        return [...oldRows, ...data];
      });
    } catch (e) {
      setError("There is some error");
    }
  };

  useEffect(() => {
    const aborter = new AbortController();
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entires) => {
      if (entires[0].isIntersecting) {
        page.current = page.current + 1;
        getTodos(page.current, aborter.signal);
      }
    });
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div>
      <div style={{ height: "300px", overflowY: "scroll" }}>
        <table style={{ width: "100%" }}>
          <thead style={{ background: "gray", color: "white" }}>
            <tr>
              <th>id</th>
              <th>title</th>
              <th>completed</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              return (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.title}</td>
                  <td>{row.completed ? "YES" : "NO"}</td>
                </tr>
              );
            })}
            <tr ref={sentinelRef}></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
