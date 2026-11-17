// The page for a request we cannot answer by redirecting (an unknown app or an unregistered address).
import { escapeHtml } from "../utils/util.html.js";

export const messagePage = (title: string, message: string): string => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: #f3f4f6; color: #1f2937; }
      main { width: 100%; max-width: 380px; padding: 1.5rem; background: #fff; border: 1px solid #e5e7eb; border-radius: 10px; }
      h1 { margin: 0 0 0.75rem; font-size: 1.25rem; }
      p { margin: 0; color: #6b7280; }
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(message)}</p>
    </main>
  </body>
</html>
`;

export const errorPage = (message: string): string => messagePage("Cannot sign in", message);
