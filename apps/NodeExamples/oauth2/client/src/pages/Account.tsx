import { useEffect, useState } from "react";
import { ApiError, getAccount } from "../api";
import { useAuth } from "../auth/AuthContext";
import type { Account as AccountData } from "../types";

const formatDate = (iso: string): string => new Date(iso).toLocaleString();

// A private page (see ProtectedRoute): the account of the person who is logged in, from GET /api/account.
export default function Account() {
  const { sessionEnded } = useAuth();
  const [account, setAccount] = useState<AccountData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false; // if the page closes before the answer arrives, drop the answer
    getAccount()
      .then((data) => {
        if (!ignore) setAccount(data);
      })
      .catch((e: unknown) => {
        if (ignore) return;
        // The server says the session is gone (ended, or past its limit): forget the person here too.
        if (e instanceof ApiError && e.status === 401) {
          sessionEnded();
          return;
        }
        setError(e instanceof Error ? e.message : "Could not load the account.");
      });
    return () => {
      ignore = true;
    };
  }, [sessionEnded]);

  return (
    <>
      <h1>Account</h1>
      {error && <p className="error">{error}</p>}
      {!account && !error && <p className="muted">Loading...</p>}
      {account && (
        <div className="card">
          <dl className="details">
            <dt>Name</dt>
            <dd>{account.name}</dd>
            <dt>Email</dt>
            <dd>{account.email ?? "-"}</dd>
            <dt>Role</dt>
            <dd>{account.role}</dd>
            <dt>First login</dt>
            <dd>{formatDate(account.createdAt)}</dd>
            <dt>Last login</dt>
            <dd>{formatDate(account.lastLoginAt)}</dd>
            <dt>User id</dt>
            <dd>{account.id}</dd>
          </dl>
        </div>
      )}
    </>
  );
}
