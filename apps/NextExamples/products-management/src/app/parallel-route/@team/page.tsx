import { connection } from "next/server";

// The @team slot. A fake slow data source: 500 ms. connection() makes it run per request.
export default async function TeamSlot() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 500));
  return (
    <>
      <b>@team slot</b> (page.tsx)
      <p style={{ marginBottom: 0 }}>Loaded at {new Date().toLocaleTimeString()} (took 500 ms)</p>
    </>
  );
}
