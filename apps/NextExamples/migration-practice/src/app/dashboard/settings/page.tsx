import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Dashboard settings" };

export default function Settings() {
  return (
    <>
      <PageHeader title="Settings" badge="Nested layout">The side menu and your note stay while you switch.</PageHeader>
      <div className="card max-w-md space-y-3">
        <label className="block text-sm">
          Shop name
          <input className="input mt-1" defaultValue="DeskKit" />
        </label>
        <button className="btn">Save (demo)</button>
      </div>
    </>
  );
}
