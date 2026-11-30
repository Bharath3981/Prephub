import { act, screen } from "@testing-library/react";
import type { JobsStats } from "@/lib/admin/types";
import { columnText } from "@/test/dom";
import { fail, ok, type Routes } from "@/test/fake-api";
import { renderWithApp } from "@/test/render";
import { JobsPage } from "./jobs-page";

const JOBS = "GET /api/v1/management/jobs";

const job = { name: "password-reset.requested", enqueued: 4, succeeded: 3, retried: 1, deadLettered: 1, running: 0, lastError: null, lastFinishedAt: "2026-03-05T12:00:00Z" };
const stats = (overrides: Partial<JobsStats> = {}) =>
  ok({ driver: "in-memory", startedAt: "2026-03-05T10:00:00Z", registeredJobs: [job.name], jobs: [job], deadLetters: [], ...overrides });
const view = (routes: Routes = {}, permissions = ["jobs.view"]) =>
  renderWithApp(<JobsPage />, { permissions, routes: { [JOBS]: stats(), ...routes } });

describe("JobsPage", () => {
  it("refuses a user without jobs.view", async () => {
    const { api } = view({}, ["audit.view"]);
    expect(await screen.findByRole("heading", { name: "You do not have access to this page" })).toBeInTheDocument();
    expect(api.callsTo(JOBS)).toHaveLength(0);
  });

  it("shows the queue and the counters of each job", async () => {
    view();
    expect(await screen.findByText("in-memory")).toBeInTheDocument();
    expect(screen.getByText(/forgets its counters/)).toBeInTheDocument();
    expect([1, 2, 3, 4, 5].map((c) => columnText(c)[0])).toEqual(["4", "3", "1", "1", "0"]);
    expect(screen.getByText("None. Everything succeeded.")).toBeInTheDocument();
  });

  it("explains a queue that has done nothing yet", async () => {
    view({ [JOBS]: stats({ driver: "sqs", registeredJobs: [], jobs: [] }) });
    expect(await screen.findByText("No jobs have run yet")).toBeInTheDocument();
    expect(screen.getByText("none")).toBeInTheDocument();
    expect(screen.queryByText(/forgets its counters/)).not.toBeInTheDocument();
  });

  it("shows the last error and the jobs that failed for good", async () => {
    view({
      [JOBS]: stats({
        jobs: [{ ...job, deadLettered: 0, lastError: "SMTP timeout", lastFinishedAt: null }],
        deadLetters: [{ job: "email.send", attempts: 5, error: "Mailbox full", at: "2026-03-05T11:00:00Z" }],
      }),
    });
    expect(await screen.findByText("SMTP timeout")).toBeInTheDocument();
    expect(screen.getByText("Mailbox full")).toBeInTheDocument();
    expect(screen.getByText("email.send")).toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    view({ [JOBS]: fail(500, "INTERNAL", "Queue is unavailable") });
    expect(await screen.findByText("Queue is unavailable")).toBeInTheDocument();
  });

  it("asks again every 5 seconds", async () => {
    jest.useFakeTimers();
    try {
      const { api } = view();
      await screen.findByText("in-memory");
      expect(api.callsTo(JOBS)).toHaveLength(1);

      await act(() => jest.advanceTimersByTimeAsync(5000));
      expect(api.callsTo(JOBS)).toHaveLength(2);
    } finally {
      jest.useRealTimers();
    }
  });
});
