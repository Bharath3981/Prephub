import { useEffect, useState } from "react";
import { ApiError, listUsers } from "../api";
import { useAuth } from "../auth/AuthContext";
import type { ListedUser } from "../types";

// A private page: it is only reachable after login (see ProtectedRoute), and the server checks the session again.
export default function Users() {
  const { sessionId, logout } = useAuth();
  const [users, setUsers] = useState<ListedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    let ignore = false; // if the page closes before the answer arrives, drop the answer
    listUsers(sessionId)
      .then(({ data }) => {
        if (!ignore) setUsers(data);
      })
      .catch((e: unknown) => {
        if (ignore) return;
        // The server says the session is gone (expired, or ended somewhere else): log out here too.
        if (e instanceof ApiError && e.status === 401) {
          void logout();
          return;
        }
        setError(e instanceof Error ? e.message : "Could not load users.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [sessionId, logout]);

  return (
    <>
      <h1>Users</h1>
      {loading && <p className="muted">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
