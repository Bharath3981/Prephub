import type { ReactElement } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageHeader } from "@/components/ui";
import type { PageWithLayout } from "@/pages/_app";

const Settings: PageWithLayout = () => (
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

Settings.getLayout = (page: ReactElement) => <DashboardLayout>{page}</DashboardLayout>;

export default Settings;
