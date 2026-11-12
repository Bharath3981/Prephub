import { useEffect, useRef, useState } from "react";

type Todo = {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
};

const limit = 20;
export function InfiniteScrollSteps() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string>("");
  const sentinelRef = useRef(null);
  const page = useRef(0);

  const getTodos = async (page = 1) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/todos?_page=${page}&_limit=${limit}`);
      if (!res.ok) {
        setError("There is some error");
      }
      const todos = await res.json();
      setTodos((oldTodos) => {
        return [...oldTodos, ...todos];
      });
    } catch (e) {
      setError("There is some error");
    }
  };
  useEffect(() => {
    //getTodos();
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entires) => {
      if (entires[0].isIntersecting) {
        page.current = page.current + 1;
        getTodos(page.current);
      }
    });
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
    };
  }, []);
  return (
    <div>
      <div style={{ height: "300px", overflowY: "auto" }}>
        <table style={{ border: "1px solid", width: "100%" }}>
          <thead style={{ backgroundColor: "gray", color: "white", textAlign: "center" }}>
            <tr>
              <th>id</th>
              <th>title</th>
              <th>completed</th>
            </tr>
          </thead>
          <tbody>
            {todos.map((todo) => {
              return (
                <tr key={todo.id}>
                  <td>{todo.id}</td>
                  <td>{todo.title}</td>
                  <td>{todo.completed ? "YES" : "NO"}</td>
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
