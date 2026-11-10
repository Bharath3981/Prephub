# Next.js examples

Small pages that show how Next.js renders: what runs on the **server**, what runs in the **browser**, and what the user receives.

```bash
cd apps/NextExamples
yarn install
yarn dev            # http://localhost:3100
```

Keep the terminal visible: every `[server]` line is the server working.

| Page | What it shows |
|---|---|
| `/orders/42` | An order page rendered on the server (Server Component) with a cart panel you can click (Client Component), and a Server Action that saves the cart |
| `/ssr-vs-csr` | The same list built on the server and built in the browser, side by side |

Each page has a "What happened" and a "See it yourself" section (terminal, View page source, disable JavaScript, Network tab).

Independent app: it has its own `package.json` and `yarn.lock`, like `apps/web`.
