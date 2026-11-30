import { screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { renderWithProviders } from "@/test/render";
import { FormSelect, Select } from "./select";

const options = [
  <option key="all" value="">All</option>,
  <option key="draft" value="DRAFT">Draft</option>,
  <option key="published" value="PUBLISHED" disabled>Published</option>,
];

describe("Select", () => {
  it("shows the chosen option and reports a new choice", async () => {
    const onChange = jest.fn();
    const { user } = renderWithProviders(<Select aria-label="Status" value="" onChange={onChange}>{options}</Select>);
    const box = screen.getByRole("combobox", { name: "Status" });
    expect(box).toHaveTextContent("All");

    await user.click(box);
    await user.click(await screen.findByRole("option", { name: "Draft" }));

    expect(onChange).toHaveBeenCalledWith("DRAFT");
  });

  it("reports the empty value for an 'All' choice", async () => {
    const onChange = jest.fn();
    const { user } = renderWithProviders(<Select aria-label="Status" value="DRAFT" onChange={onChange}>{options}</Select>);

    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "All" }));

    expect(onChange).toHaveBeenCalledWith("");
  });

  it("marks a disabled option", async () => {
    const { user } = renderWithProviders(<Select aria-label="Status" value="" onChange={jest.fn()}>{options}</Select>);
    await user.click(screen.getByRole("combobox", { name: "Status" }));
    expect(await screen.findByRole("option", { name: "Published" })).toHaveAttribute("aria-disabled", "true");
  });

  it("shows a placeholder when there is no matching value, and can be disabled", () => {
    renderWithProviders(
      <Select aria-label="Role" value="" onChange={jest.fn()} disabled placeholder="Choose a role">
        <option value="1">Admin</option>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Role" })).toHaveTextContent("Choose a role");
    expect(screen.getByRole("combobox", { name: "Role" })).toBeDisabled();
  });
});

describe("FormSelect", () => {
  it("writes the choice into the form", async () => {
    const onSubmit = jest.fn();
    function Form() {
      const { control, handleSubmit } = useForm({ defaultValues: { status: "" } });
      return (
        <form onSubmit={handleSubmit((v) => onSubmit(v))}>
          <FormSelect control={control} name="status" aria-label="Status">{options}</FormSelect>
          <button>Save</button>
        </form>
      );
    }
    const { user } = renderWithProviders(<Form />);

    await user.click(screen.getByRole("combobox", { name: "Status" }));
    await user.click(await screen.findByRole("option", { name: "Draft" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onSubmit).toHaveBeenCalledWith({ status: "DRAFT" });
  });
});
