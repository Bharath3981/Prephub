import { screen, within } from "@testing-library/react";

/** The open dialog with this title, to look for buttons and fields inside it only. */
export async function findDialog(title: string | RegExp) {
  const heading = await screen.findByRole("heading", { name: title });
  const dialog = heading.closest("dialog");
  if (!dialog) throw new Error(`"${String(title)}" is a heading, but not inside a dialog`);
  return within(dialog);
}

/** The text of one column in every table row, top to bottom (the header row is skipped). */
export const columnText = (column = 0) =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => within(row).getAllByRole("cell")[column]?.textContent ?? "");
