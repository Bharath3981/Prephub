import { useEffect, useState } from "react";
import { getAccount } from "../api";
import type { Account as AccountData } from "../types";

// Shows the account from GET /api/account. It is open for now; it will need a login later.
export default function Account() {
  const [account, setAccount] = useState<AccountData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false; // if the page closes before the answer arrives, drop the answer
    getAccount()
      .then((data) => {
        if (!ignore) setAccount(data);
      })
      .catch((e: unknown) => {
        if (!ignore) setError(e instanceof Error ? e.message : "Could not load the account.");
      });
    return () => {
      ignore = true;
    };
  }, []);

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
            <dd>{account.email}</dd>
            <dt>Role</dt>
            <dd>{account.role}</dd>
            <dt>Status</dt>
            <dd>{account.status}</dd>
            <dt>User id</dt>
            <dd>{account.id}</dd>
          </dl>
        </div>
      )}
    </>
  );
}
