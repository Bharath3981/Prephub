import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiRequestError } from "@/lib/api/errors";

/**
 * Puts an API error onto a form. Field problems (422) go next to their field; anything else is
 * returned as a message for the form-level alert.
 *
 * The API names fields like "body.title"; the form field is "title".
 */
export function applyApiError<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>, known: string[]): string | null {
  if (!(err instanceof ApiRequestError)) return "Something went wrong. Please try again.";
  const unplaced: string[] = [];
  for (const [path, message] of Object.entries(err.fieldErrors)) {
    const field = path.split(".").slice(1).join(".") || path;
    if (known.includes(field)) setError(field as Path<T>, { type: "server", message });
    else unplaced.push(message);
  }
  if (err.status === 422) return unplaced.length ? unplaced.join(" ") : null;
  return err.message;
}
