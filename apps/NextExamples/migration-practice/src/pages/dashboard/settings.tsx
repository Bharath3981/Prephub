import type { ReactElement } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import type { PageWithLayout } from "@/pages/_app";

const Settings: PageWithLayout = () => <h1>Dashboard settings</h1>;

Settings.getLayout = (page: ReactElement) => <DashboardLayout>{page}</DashboardLayout>;

export default Settings;
