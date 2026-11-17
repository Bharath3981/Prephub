import { createHash } from "node:crypto";

// SHA-256 as hex. Request ids and codes are stored as this hash, never as the value itself.
export const sha256Hex = (value: string): string => createHash("sha256").update(value).digest("hex");
