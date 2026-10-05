import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

/**
 * Markdown -> safe HTML. Markdown allows raw HTML, so the output of the converter is NOT safe.
 * Everything goes through an allowlist: only these tags, attributes and URL schemes survive;
 * <script>, <iframe>, event handlers (onerror=...), javascript: links and the like are removed.
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "ul", "ol", "li", "blockquote",
    "pre", "code", "em", "strong", "del", "a", "img", "table", "thead", "tbody", "tr", "th", "td",
  ],
  allowedAttributes: {
    a: ["href", "title", "rel"], // rel is added by the transform below
    img: ["src", "alt", "title"],
    code: ["class"],
    th: ["align"],
    td: ["align"],
  },
  // Keep only syntax-highlight classes such as "language-ts".
  allowedClasses: { code: ["language-*"] },
  allowedSchemes: ["http", "https", "mailto"],
  allowProtocolRelative: false, // "//evil.example/x" would inherit the page scheme; refuse it
  allowedSchemesByTag: { img: ["http", "https"] }, // no data: or other image sources
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer nofollow" }),
  },
};

export const renderMarkdown = (markdown: string): string =>
  sanitizeHtml(marked.parse(markdown, { async: false, gfm: true }), SANITIZE_OPTIONS);
