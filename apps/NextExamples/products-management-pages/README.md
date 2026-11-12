# Products management, with the Pages Router

The same app as `../products-management` (which uses the App Router), built with the **Pages Router**.
It uses the **same Postgres database**, so run the database setup of `products-management` once
(`yarn db:setup` there) and copy its `.env.local` here (or copy `.env.example` and put the real password in it).

```bash
yarn install
yarn dev            # http://localhost:3000
```

For the built-ahead pages (`/products`, `/products/[id]`, `/footer-management`) to behave as in production, use:

```bash
yarn build
yarn start
```

## Pages (`src/pages`)

| File | URL | How it gets its data |
|---|---|---|
| `index.tsx` | `/` | none |
| `products/index.tsx` | `/products` | `getStaticProps` + `revalidate: 3600` (ISR). The cart is loaded in the browser from `/api/cart` |
| `products/[id].tsx` | `/products/1` | `getStaticPaths` (first 3 ids, `fallback: "blocking"`) + `getStaticProps` + `revalidate: 3600` |
| `manage-products.tsx` | `/manage-products` | `getServerSideProps` (SSR, always the real values) |
| `footer-management.tsx` | `/footer-management` | `getStaticProps` with a slow (800 ms) source + `revalidate: 3600`, and a "Clear footer cache" button |
| `orders.tsx` | `/orders` | placeholder, like in products-management |
| `_app.tsx` | every page | the one shared layout (Banner) |

## API routes (`src/pages/api`), the Pages Router version of Server Actions and Route Handlers

| Route | What it does |
|---|---|
| `GET /api/products` | the product list as JSON (the Pages Router version of a Route Handler) |
| `GET/POST /api/cart` | read the cart / add one product |
| `PATCH/DELETE /api/cart/[productId]` | change the quantity / remove the product |
| `PUT /api/products/[id]` | edit a product, then `res.revalidate()` rebuilds `/products` and `/products/[id]` at once |
| `POST /api/revalidate-footer` | rebuild `/footer-management` |

Code that is not a page lives outside `pages/` (`src/components`, `src/lib`), because every file in `pages/` becomes a URL.
The parallel routes page of products-management has no Pages Router equivalent (parallel routes are an App Router feature).
