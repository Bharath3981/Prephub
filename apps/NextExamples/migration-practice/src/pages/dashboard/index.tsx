import type { ReactElement } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageHeader } from "@/components/ui";
import type { PageWithLayout } from "@/pages/_app";

const Dashboard: PageWithLayout = () => (
  <>
    <PageHeader title="Overview" badge="Nested layout">Your shop at a glance.</PageHeader>
    <div className="grid gap-4 sm:grid-cols-3">
      {[["Orders today", "12"], ["Revenue", "$840"], ["Returns", "1"]].map(([label, value]) => (
        <div key={label} className="card">
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      ))}
    </div>
  </>
);

Dashboard.getLayout = (page: ReactElement) => <DashboardLayout>{page}</DashboardLayout>;

export default Dashboard;
