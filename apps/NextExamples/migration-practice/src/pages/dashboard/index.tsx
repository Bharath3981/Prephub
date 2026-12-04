import type { ReactElement } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import type { PageWithLayout } from "@/pages/_app";

const Dashboard: PageWithLayout = () => <h1>Dashboard overview</h1>;

Dashboard.getLayout = (page: ReactElement) => <DashboardLayout>{page}</DashboardLayout>;

export default Dashboard;
