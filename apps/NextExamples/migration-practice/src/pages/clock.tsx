import { PageHeader } from "@/components/ui";
import type { NextPage } from "next";

interface Props {
  time: string;
  where: "server" | "browser";
}

// getInitialProps (the oldest data method): runs on the server for a direct load, in the browser on navigation.
const Clock: NextPage<Props> = ({ time, where }) => (
  <>
    <PageHeader title="Server time" badge="getInitialProps">Open it directly, then by a link, and compare.</PageHeader>
    <div className="card max-w-md">
      <p className="text-2xl font-bold">{time}</p>
      <p className="text-slate-600">Fetched on the {where}</p>
    </div>
  </>
);

Clock.getInitialProps = async ({ req }) => ({
  time: new Date().toISOString(),
  where: req ? "server" : "browser",
});

export default Clock;
