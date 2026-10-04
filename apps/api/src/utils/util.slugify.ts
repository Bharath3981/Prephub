/** "Event Loop!" -> "event-loop". Accents are stripped, anything else becomes a hyphen. */
export const slugify = (text: string, maxLength = 40): string =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
