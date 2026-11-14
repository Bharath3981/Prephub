import { useAuth } from "../auth/AuthContext";

// A private page: it is only reachable after login (see ProtectedRoute).
export default function Account() {
  const { user, sessionId } = useAuth();
  if (!user) return null; // ProtectedRoute already guarantees a user; this narrows the type for TypeScript

  return (
    <>
      <h1>Account</h1>
      <div className="card">
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Role</dt>
          <dd>{user.role}</dd>
          <dt>User id</dt>
          <dd>{user.id}</dd>
          <dt>Session id</dt>
          <dd>{sessionId}</dd>
        </dl>
      </div>
    </>
  );
}
