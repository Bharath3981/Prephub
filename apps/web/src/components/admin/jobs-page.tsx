"use client";

import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Card, PageHeader } from "@/components/ui/card";
import { RequirePermission } from "@/components/admin/require-permission";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, Table, Td } from "@/components/admin/bits";
import { apiFetch } from "@/lib/api/client";
import type { JobsStats } from "@/lib/admin/types";
import { formatDateTime } from "@/lib/utils";
import { useTableSort } from "@/lib/admin/sort";

export function JobsPage() {
  return (
    <RequirePermission permission="jobs.view">
      <Content />
    </RequirePermission>
  );
}

function Content() {
  const { data, isLoading, error, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => (await apiFetch<JobsStats>("/api/v1/management/jobs")).data,
    refetchInterval: 5000, // a live view: ask again every 5 seconds while the page is open
  });

  if (isLoading) return <LoadingBlock />;
  if (error || !data) return <ErrorBlock error={error} retry={refetch} />;

  return (
    <div>
      <PageHeader title="Background jobs" description="Work done outside the request, such as sending emails. Refreshes every 5 seconds." />
      <Card className="mb-6 grid gap-4 p-5 text-sm sm:grid-cols-3">
        <div><p className="text-muted">Queue</p><p className="font-medium">{data.driver}</p></div>
        <div><p className="text-muted">Counting since</p><p className="font-medium">{formatDateTime(data.startedAt)}</p></div>
        <div><p className="text-muted">Registered jobs</p><p className="font-medium">{data.registeredJobs.join(", ") || "none"}</p></div>
        {data.driver === "in-memory" && <p className="text-xs text-muted sm:col-span-3">The in-memory queue forgets its counters when the server restarts, and loses waiting jobs if the process dies. A durable queue (SQS) replaces it later.</p>}
      </Card>

      <h2 className="mb-2 font-semibold">Jobs</h2>
      {data.jobs.length === 0 ? <EmptyBlock title="No jobs have run yet" /> : (
        <JobsTable jobs={data.jobs} />
      )}

      <h2 className="mb-2 mt-8 font-semibold">Dead letters</h2>
      <p className="mb-2 text-sm text-muted">Jobs that failed after every retry. Payloads are not shown because they contain personal data.</p>
      {data.deadLetters.length === 0 ? <EmptyBlock title="None. Everything succeeded." /> : (
        <DeadLettersTable items={data.deadLetters} />
      )}
      <p className="mt-4 text-xs text-muted">Last checked {new Date(dataUpdatedAt).toLocaleTimeString()}</p>
    </div>
  );
}

type JobRow = JobsStats["jobs"][number];
type DeadLetterRow = JobsStats["deadLetters"][number];

function JobsTable({ jobs }: { jobs: JobRow[] }) {
  const table = useTableSort(jobs, {
    job: (j) => j.name, queued: (j) => j.enqueued, succeeded: (j) => j.succeeded, retried: (j) => j.retried,
    failed: (j) => j.deadLettered, running: (j) => j.running, last: (j) => j.lastFinishedAt,
  });
  return (
    <Table>
      <thead><tr><SortTh label="Job" sortKey="job" sort={table.sort} onSort={table.toggle} /><SortTh label="Queued" sortKey="queued" sort={table.sort} onSort={table.toggle} /><SortTh label="Succeeded" sortKey="succeeded" sort={table.sort} onSort={table.toggle} /><SortTh label="Retried" sortKey="retried" sort={table.sort} onSort={table.toggle} /><SortTh label="Failed for good" sortKey="failed" sort={table.sort} onSort={table.toggle} /><SortTh label="Running" sortKey="running" sort={table.sort} onSort={table.toggle} /><SortTh label="Last result" sortKey="last" sort={table.sort} onSort={table.toggle} /></tr></thead>
      <tbody>
        {table.rows.map((j) => (
          <tr key={j.name}>
            <Td><code className="text-xs">{j.name}</code></Td>
            <Td>{j.enqueued}</Td><Td>{j.succeeded}</Td><Td>{j.retried}</Td>
            <Td>{j.deadLettered > 0 ? <Badge tone="danger">{j.deadLettered}</Badge> : 0}</Td>
            <Td>{j.running}</Td>
            <Td className="text-xs text-muted">{j.lastError ? <span className="text-danger">{j.lastError}</span> : j.lastFinishedAt ? formatDateTime(j.lastFinishedAt) : "–"}</Td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}

function DeadLettersTable({ items }: { items: DeadLetterRow[] }) {
  const table = useTableSort(items, { when: (d) => d.at, job: (d) => d.job, attempts: (d) => d.attempts, error: (d) => d.error });
  return (
    <Table>
      <thead><tr><SortTh label="When" sortKey="when" sort={table.sort} onSort={table.toggle} /><SortTh label="Job" sortKey="job" sort={table.sort} onSort={table.toggle} /><SortTh label="Attempts" sortKey="attempts" sort={table.sort} onSort={table.toggle} /><SortTh label="Error" sortKey="error" sort={table.sort} onSort={table.toggle} /></tr></thead>
      <tbody>
        {table.rows.map((d, i) => (
          <tr key={i}><Td className="whitespace-nowrap text-muted">{formatDateTime(d.at)}</Td><Td><code className="text-xs">{d.job}</code></Td><Td>{d.attempts}</Td><Td className="text-danger">{d.error}</Td></tr>
        ))}
      </tbody>
    </Table>
  );
}
