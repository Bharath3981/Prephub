import { screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { makeTag } from "@/test/factories";
import { fakeApi, ok } from "@/test/fake-api";
import { renderWithProviders } from "@/test/render";
import { TagsInput } from "./tags-input";

const existing = [makeTag({ name: "Closures", entryCount: 1 }), makeTag({ name: "Promises", entryCount: 3 })];

function setup(initial: string[] = [], max?: number) {
  fakeApi({ "GET /api/v1/management/tags": ok({ tags: existing }) });
  const onChange = jest.fn();
  function Harness() {
    const [value, setValue] = useState(initial);
    return (
      <>
        <TagsInput id="tags" value={value} max={max} onChange={(v) => { setValue(v); onChange(v); }} />
        <button>elsewhere</button>
      </>
    );
  }
  return { onChange, ...renderWithProviders(<Harness />) };
}
const box = () => screen.getByRole("combobox");
const option = (name: RegExp) => screen.findByRole("option", { name });

describe("TagsInput", () => {
  it("lists existing tags with their use and picks one", async () => {
    const { user, onChange } = setup();
    await user.click(box());

    expect(await option(/#Closures/)).toHaveTextContent("1 entry");
    expect(await option(/#Promises/)).toHaveTextContent("3 entries");

    await user.click(await option(/#Promises/));
    expect(onChange).toHaveBeenLastCalledWith(["Promises"]);
    expect(screen.queryByRole("option", { name: /#Promises/ })).not.toBeInTheDocument();
  });

  it("narrows the list while typing and picks with the keyboard", async () => {
    const { user, onChange } = setup();
    await user.type(box(), "clos");
    await option(/#Closures/);
    expect(screen.queryByRole("option", { name: /#Promises/ })).not.toBeInTheDocument();

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowUp}{ArrowDown}{Enter}"); // row 0 is "Create", row 1 the tag
    expect(onChange).toHaveBeenLastCalledWith(["Closures"]);
  });

  it.each(["{Enter}", ","])("creates a new tag with %s", async (key) => {
    const { user, onChange } = setup();
    await user.type(box(), `Generators${key}`);
    expect(onChange).toHaveBeenLastCalledWith(["Generators"]);
    expect(box()).toHaveValue("");
  });

  it("adds the typed tag when focus leaves the box", async () => {
    const { user, onChange } = setup();
    await user.type(box(), "Streams");
    await user.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(onChange).toHaveBeenLastCalledWith(["Streams"]);
  });

  it("does not add the same tag twice, whatever the capitals", async () => {
    const { user, onChange } = setup(["Closures"]);
    await user.type(box(), "closures,");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes a tag with its button or with Backspace", async () => {
    const { user, onChange } = setup(["Closures", "Promises"]);

    await user.click(screen.getByRole("button", { name: "Remove Closures" }));
    expect(onChange).toHaveBeenLastCalledWith(["Promises"]);

    await user.type(box(), "{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("closes the list with Escape", async () => {
    const { user } = setup();
    await user.click(box());
    await option(/#Closures/);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("stops at the maximum", () => {
    setup(["a", "b"], 2);
    expect(box()).toBeDisabled();
    expect(box()).toHaveAttribute("placeholder", "Maximum reached");
  });

  it("says when every existing tag is already added", async () => {
    const { user } = setup(["Closures", "Promises"]);
    await user.click(box());
    await waitFor(() => expect(screen.getByText("All existing tags are already added.")).toBeInTheDocument());
  });
});
