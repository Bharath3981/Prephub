import { screen } from "@testing-library/react";
import { ApiRequestError } from "@/lib/api/errors";
import { renderWithProviders } from "@/test/render";
import { EmptyBlock, ErrorBlock, LoadingBlock, SortTh, StatusBadge } from "./bits";

describe("admin building blocks", () => {
  it("shows a spinner while loading", () => {
    renderWithProviders(<LoadingBlock />);
    expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  });

  it("shows the API's message and retries", async () => {
    const retry = jest.fn();
    const { user } = renderWithProviders(<ErrorBlock error={new ApiRequestError(500, "X", "Database is down")} retry={retry} />);

    expect(screen.getByText("Database is down")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalled();
  });

  it("shows no retry button when retrying is not possible", () => {
    renderWithProviders(<ErrorBlock error={new Error("x")} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows an empty state with its advice", () => {
    renderWithProviders(<EmptyBlock title="No tags">Create one.</EmptyBlock>);
    expect(screen.getByText("No tags")).toBeInTheDocument();
    expect(screen.getByText("Create one.")).toBeInTheDocument();
  });

  it.each([["PUBLISHED", "Published"], ["DISABLED", "Disabled"], ["UNKNOWN", "Unknown"]])("labels %s as %s", (status, label) => {
    renderWithProviders(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it.each([
    [null, "none"],
    [{ key: "name", dir: "asc" as const }, "ascending"],
    [{ key: "name", dir: "desc" as const }, "descending"],
    [{ key: "other", dir: "asc" as const }, "none"],
  ])("tells screen readers how a column is sorted (%j)", async (sort, expected) => {
    const onSort = jest.fn();
    const { user } = renderWithProviders(
      <table><thead><tr><SortTh label="Name" sortKey="name" sort={sort} onSort={onSort} /></tr></thead></table>,
    );

    expect(screen.getByRole("columnheader")).toHaveAttribute("aria-sort", expected);
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(onSort).toHaveBeenCalledWith("name");
  });
});
