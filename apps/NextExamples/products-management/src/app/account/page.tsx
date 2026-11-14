import { Suspense } from "react";
import { ProfileForm } from "@/components/ProfileForm";
import { logoutAction } from "@/app/auth-actions";
import { requireUser } from "@/lib/auth";

// /account is a PRIVATE page. It has two gates:
//  1. src/proxy.ts: no session cookie at all, so the visitor is sent to /login before this page runs.
//  2. requireUser() below: the cookie is looked up in the database. A missing, forged, expired or logged-out session is sent to /login.
// Gate 2 is the real security. The private data is read only AFTER it passes.
export default function AccountPage() {
  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ marginTop: 0 }}>My account</h1>
      <Suspense fallback={<p>Loading your account...</p>}>
        <AccountDetails />
      </Suspense>
    </div>
  );
}

async function AccountDetails() {
  const user = await requireUser("/account");

  return (
    <div style={{ display: "grid", gap: 16, maxWidth: 520 }}>
      <table style={{ borderCollapse: "collapse" }}>
        <tbody>
          <Row label="E-mail" value={user.email} />
          <Row label="Member since" value={user.createdAt.toLocaleDateString("en-GB")} />
          <Row label="This login ends" value={user.sessionExpiresAt.toLocaleString("en-GB")} />
        </tbody>
      </table>
      <ProfileForm initialName={user.name} />
      <form action={logoutAction}>
        <button type="submit">Log out</button>
      </form>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <td style={{ padding: "4px 16px 4px 0", color: "#555" }}>{label}</td>
      <td style={{ padding: "4px 0" }}>{value}</td>
    </tr>
  );
}
