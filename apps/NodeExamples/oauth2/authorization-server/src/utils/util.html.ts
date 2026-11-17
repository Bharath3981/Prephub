// Helpers for the pages this server writes by hand.
import type { Response } from "express";

// Anything that comes from outside (an app's name, an error message) must be escaped before it goes into HTML,
// otherwise "<script>" in it would run in the user's browser (XSS).
export const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

// Sends a page with the headers a login page needs.
export function sendHtml(res: Response, status: number, html: string): void {
  res
    .status(status)
    .set({
      "Content-Type": "text/html; charset=utf-8",
      // Nobody may show this page inside a frame of their own. Otherwise a hostile site could hide it under a fake
      // button and trick the user into using it (clickjacking). Two headers: the old one and the modern one.
      "X-Frame-Options": "DENY",
      // Nothing may load from anywhere (no scripts, images or fonts); only our own inline style. No form-action rule:
      // browsers apply it to the redirect after the form is sent too, and that redirect goes to the app's address.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      // The address of this page contains the request; do not pass it on to other sites.
      "Referrer-Policy": "no-referrer",
    })
    .send(html);
}
