This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Database (Postgres)

The app keeps products, the cart and orders in its own Postgres database, `products_management`, on the shared Postgres server (`localhost:5432`).

```bash
# 1. Create the user and the database once (the password can be any value you choose)
docker exec -i tbn-postgres-1 psql -U postgres -c "CREATE ROLE products_management LOGIN PASSWORD 'choose-a-password'"
docker exec -i tbn-postgres-1 psql -U postgres -c "CREATE DATABASE products_management OWNER products_management"

# 2. Tell the app how to connect
cp .env.example .env.local        # then put the same password in .env.local

# 3. Create the tables and the sample data (safe to run again)
yarn db:setup
```

| Table | What it holds |
|---|---|
| `users` | One demo user for now (there is no login yet) |
| `products` | The 8 sample products |
| `cart_items` | A user's cart: one row per product, with a quantity |
| `orders`, `order_items` | Created from a cart at checkout. The order lines copy the product name and price, so an old order keeps what was paid |

Where the database is used in the code:

```text
db/schema.sql, db/seed.sql        the tables and the sample data
scripts/setup-db.mjs              runs them (yarn db:setup)
src/lib/db.ts                     the connection pool (server only)
src/lib/products.ts               getProducts, updateProduct (SQL queries)
src/lib/cart.ts                   getCart, addToCart, changeQuantity, removeItem (SQL queries)
src/app/actions.ts                Server Actions: change the cart in Postgres, then revalidatePath("/products")
src/app/products/page.tsx         Server Component page: reads the products and the cart, renders <Products /> and <Cart />
src/components/Products.tsx       the products list (Server Component)
src/components/AddToCartButton.tsx  a small Client Component inside each product row
src/components/Cart.tsx           the cart (Client Component, receives the items as props)
src/app/manage-products/page.tsx  "Manage products": Server Component page that reads the products
src/components/ManageProducts.tsx the table (Server Component)
src/components/EditableProductRow.tsx  one editable row: name, price, stock and Save (Client Component)
```

## Caching (Cache Components)

`next.config.ts` has `cacheComponents: true`. Everything is rendered per request unless you cache it on purpose.

- `/products` is built from two parts:
  - `CachedProducts` uses `"use cache"` with `cacheTag("products")` and a cache life of 1 hour (`revalidate: 3600`, `expire: 1 day`). Visitors get the stored copy, and Postgres is not asked again.
  - `CartPanel` is read from Postgres on every request (inside `<Suspense>`), because the cart belongs to one user.
- Editing a product (`updateProductAction`) calls `updateTag("products")`, so the cached list is rebuilt on the next visit.
- Cart actions call `refresh()`: the page is requested again, the cart is re-read, and the cached list is **not** touched.
- To see it: the line `[server] CachedProducts is rendering` is printed in the terminal only when the list is built, not when it is served from the cache.

## Login and the private page

- **Log in** at `/login` with e-mail and password. The demo account is `demo@example.com`; its password is `DEMO_USER_PASSWORD` in your `.env.local`.
  To choose your own, edit that value (10 characters or more) and run `yarn user:set-password`.
- **`/account` is private.** It shows the user's details and lets them change their display name (a Server Action that works only for the logged-in user).
- **How it works**
  - Users are in Postgres (`users`); only a scrypt **hash** of the password is stored (`src/lib/password.ts`).
  - A login creates a **session** in the database (`sessions`). The browser gets a random token in an `httpOnly` cookie, and the database keeps only the token's SHA-256 hash.
    Deleting the row logs the browser out at once (`src/lib/auth.ts`).
  - **Two gates** protect `/account`: `src/proxy.ts` (no cookie: redirect to `/login`) and `requireUser()` in the page and in the Server Action,
    which look the session up in the database. The proxy is only a fast first check, the second gate is the real security.
  - Login uses one generic error for a wrong e-mail or password, checks the password against a dummy hash when the e-mail does not exist,
    locks an e-mail for 15 minutes after 5 failed attempts, makes a new token for each login, and only follows `?next=` to a path inside the site.
- The cart and the Manage products page are **not** protected yet, and the cart still belongs to the demo user.
