import { act, fireEvent, render, screen } from "@testing-library/react";
import { ToastProvider, useToast } from "./toast";

function Buttons() {
  const toast = useToast();
  return (
    <>
      <button onClick={() => toast.success("Saved")}>ok</button>
      <button onClick={() => toast.error("Could not save")}>bad</button>
    </>
  );
}

describe("ToastProvider", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("shows messages and removes them after 4.5 seconds", () => {
    render(<ToastProvider><Buttons /></ToastProvider>);

    fireEvent.click(screen.getByText("ok"));
    fireEvent.click(screen.getByText("bad"));
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("Could not save")).toBeInTheDocument();

    act(() => jest.advanceTimersByTime(4500));
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    expect(screen.queryByText("Could not save")).not.toBeInTheDocument();
  });

  it("refuses to be used without the provider", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Buttons />)).toThrow("useToast must be used inside <ToastProvider>");
  });
});
