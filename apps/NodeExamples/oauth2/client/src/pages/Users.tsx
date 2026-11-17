import { useEffect, useState } from "react";
import { ApiError, listUsers } from "../api";
import { useAuth } from "../auth/AuthContext";
import type { ListedUser } from "../types";

const formatDate = (iso: string): string => new Date(iso).toLocaleString();

// A private page (see ProtectedRoute), and the server checks the session again: GET /api/users answers 401 without one.
export default function Users() {
  const { sessionEnded } = useAuth();
  const [users, setUsers] = useState<ListedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    listUsers()
      .then(({ data }) => {
        if (!ignore) setUsers(data);
      })
      .catch((e: unknown) => {
        if (ignore) return;
        // The server says the session is gone (ended, or past its limit): forget the person here too.
        if (e instanceof ApiError && e.status === 401) {
          sessionEnded();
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
  }, [sessionEnded]);

  return (
    <>
      <h1>Users</h1>
      <p className="muted">The people who have logged in to this app at least once.</p>
      {loading && <p className="muted">Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Last login</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email ?? "-"}</td>
                <td>{user.role}</td>
                <td>{formatDate(user.lastLoginAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
