import { useState, useEffect, useRef } from "react";
type Todo = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};
const TODO_URL = "https://jsonplaceholder.typicode.com/todos?_page=1&_limit=20";
const LIMIT = 20;
export function InfiniteScrollSteps() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string>("");
  const sentinelRef = useRef(null);
  const page = useRef(0);

  // useEffect(() => {
  //   getTodos();
  //   return () => {
  //     setError("");
  //   };
  // }, []);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        console.log("Reached bottom");
        page.current = page.current + 1;
        getTodos(page.current);
      }
    });
    observer.observe(sentinel);
    return function () {
      observer.disconnect();
    };
  }, []);

  const getTodos = async (page = 1) => {
    try {
      const res = await fetch(`https://jsonplaceholder.typicode.com/todos?_page=${page}&_limit=${LIMIT}`);
      if (!res.ok) {
        setError("There is some error");
      }
      const todos = await res.json();
      setTodos((oldTodos) => {
        return [...oldTodos, ...todos];
      });
      console.log(todos);
    } catch (e) {
      setError("There is some error");
    }
  };
  return (
    <div>
      <span style={{ color: "red" }}>{error}</span>
      <div style={{ height: "300px", overflowY: "auto" }}>
        <table style={{ border: "1px solid black", width: "100%" }}>
          <thead style={{ backgroundColor: "lightgray", textAlign: "center" }}>
            <tr>
              <th>Id</th>
              <th>Title</th>
              <th>Completed</th>
            </tr>
          </thead>
          <tbody>
            {todos.map((todo) => {
              return (
                <tr key={todo.id}>
                  <td>{todo.id}</td>
                  <td>{todo.title}</td>
                  <td>{todo.completed ? "Yes" : "No"}</td>
                </tr>
              );
            })}
            <tr ref={sentinelRef} style={{ height: "1px" }}></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
