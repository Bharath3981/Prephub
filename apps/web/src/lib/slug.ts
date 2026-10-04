/** "What is a closure?" -> "what-is-a-closure". The API validates slugs too; this just saves typing. */
export const slugify = (text: string, max = 64): string =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/g, "");
