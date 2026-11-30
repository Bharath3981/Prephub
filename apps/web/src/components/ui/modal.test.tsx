import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/render";
import { ConfirmDialog, Modal } from "./modal";

describe("Modal", () => {
  it("shows nothing while closed", () => {
    renderWithProviders(<Modal open={false} onClose={jest.fn()} title="Edit">content</Modal>);
    expect(screen.queryByText("content")).not.toBeInTheDocument();
  });

  it("shows its title and content when open, and closes the dialog when told to", () => {
    const onClose = jest.fn();
    const { rerender } = renderWithProviders(<Modal open onClose={onClose} title="Edit">content</Modal>);

    expect(screen.getByRole("dialog")).toHaveAttribute("open");
    expect(screen.getByRole("heading", { name: "Edit" })).toBeInTheDocument();

    rerender(<Modal open={false} onClose={onClose} title="Edit">content</Modal>);
    expect(screen.queryByText("content")).not.toBeInTheDocument();
  });

  it("asks to close on a backdrop click, but not on a click inside", async () => {
    const onClose = jest.fn();
    const { user } = renderWithProviders(<Modal open onClose={onClose} title="Edit">content</Modal>);

    await user.click(screen.getByText("content"));
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole("dialog")); // the dialog element itself is the backdrop
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("tells the parent when the browser closes the dialog (Escape)", () => {
    const onClose = jest.fn();
    renderWithProviders(<Modal open onClose={onClose} title="Edit">content</Modal>);
    fireEvent(screen.getByRole("dialog"), new Event("close"));
    expect(onClose).toHaveBeenCalled();
  });
});

describe("ConfirmDialog", () => {
  const props = { open: true, title: "Delete it?", message: "It is gone for good.", confirmLabel: "Delete" };

  it("confirms or cancels", async () => {
    const onConfirm = jest.fn();
    const onClose = jest.fn();
    const { user } = renderWithProviders(<ConfirmDialog {...props} onConfirm={onConfirm} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("blocks both buttons while working, so nothing runs twice", () => {
    renderWithProviders(<ConfirmDialog {...props} busy onConfirm={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByRole("button", { name: "Working…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  });
});
