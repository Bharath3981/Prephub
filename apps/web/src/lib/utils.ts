/** Joins class names, skipping anything falsy: cn("a", cond && "b"). */
export const cn = (...parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join(" ");

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** "event loop" -> "Event loop", a readable label for kinds like QUESTION. */
export const titleCase = (value: string): string => value.charAt(0) + value.slice(1).toLowerCase();
