import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/test/render";
import { CopyLink } from "./copy-link";

const link = "http://localhost:3000/reset-password?token=abc";
const view = () => renderWithProviders(<CopyLink link={link} label="Invite link" />);

describe("CopyLink", () => {
  it("shows the link read-only, with a warning", () => {
    view();
    expect(screen.getByRole("textbox", { name: "Invite link" })).toHaveValue(link);
    expect(screen.getByRole("textbox", { name: "Invite link" })).toHaveAttribute("readonly");
    expect(screen.getByRole("status")).toHaveTextContent("Share it privately");
  });

  it("copies the link and says so", async () => {
    const { user } = view(); // user-event gives the test a clipboard
    const write = jest.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(write).toHaveBeenCalledWith(link);
  });

  it("selects the text when the clipboard is blocked", async () => {
    const { user } = view();
    jest.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("blocked"));
    await user.click(screen.getByRole("button", { name: "Copy link" }));

    const input = screen.getByRole<HTMLInputElement>("textbox", { name: "Invite link" });
    expect(input).toHaveFocus();
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, link.length]);
    expect(screen.queryByRole("button", { name: "Copied" })).not.toBeInTheDocument();
  });
});
