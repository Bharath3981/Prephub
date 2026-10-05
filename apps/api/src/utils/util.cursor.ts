import { z } from "zod";

/**
 * Cursor (keyset) pagination: instead of "page 7" the client says "continue after this row".
 * The cursor is the position of the last row (its timestamp and id), encoded as an opaque string.
 * It stays fast on huge tables (the database seeks straight to the position through an index)
 * and does not skip or repeat rows when new ones arrive while paging.
 */
const CursorSchema = z.object({ t: z.string().datetime(), id: z.string().min(1).max(64) });
export interface CursorPosition {
  createdAt: Date;
  id: string;
}

export const encodeCursor = (position: CursorPosition): string =>
  Buffer.from(JSON.stringify({ t: position.createdAt.toISOString(), id: position.id })).toString("base64url");

/** Returns null for anything that is not a cursor we produced. */
export const decodeCursor = (cursor: string): CursorPosition | null => {
  try {
    const parsed = CursorSchema.safeParse(JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")));
    return parsed.success ? { createdAt: new Date(parsed.data.t), id: parsed.data.id } : null;
  } catch {
    return null;
  }
};
