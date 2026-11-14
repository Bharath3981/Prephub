// Methods that only READ: they do not change anything on the server, so the origin and body checks skip them.
export const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);
