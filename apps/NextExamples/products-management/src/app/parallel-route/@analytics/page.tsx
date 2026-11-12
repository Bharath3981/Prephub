import { connection } from "next/server";

// The @analytics slot. A slower fake data source: 1500 ms.
export default async function AnalyticsSlot() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return (
    <>
      <b>@analytics slot</b> (page.tsx)
      <p style={{ marginBottom: 0 }}>Loaded at {new Date().toLocaleTimeString()} (took 1500 ms)</p>
    </>
  );
}
