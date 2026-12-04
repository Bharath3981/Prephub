# Interview prep: CITY HOME (Lead Ecommerce Engineer)

Client: <https://www.cityhome.com/> (US furniture and home retailer, formerly CITY Furniture; online and stores).
Observed on 2026-12-04 from one visit (home, one product page, search). It shows the front end and third-party
services only, not the internal back end. Job description gaps: [JOB-GAPS.md](JOB-GAPS.md), items 16 to 37.

## 1. Their storefront

| Area | Observed | What it means for you |
|---|---|---|
| Frontend | Next.js **Pages Router**, server-rendered per request (`getServerSideProps`), catch-all route for content pages | Know Pages Router and App Router, and how to migrate |
| CMS | **Builder.io** with targeting | Learn component registration and content models |
| Search | **Constructor.io** (autocomplete, results, filters, sort) | The JD says Elasticsearch: ask where it is used |
| Edge and security | CloudFront, AWS WAF | Caching and WAF rules |
| Monitoring and tags | New Relic, Google Tag Manager | Third-party script cost |
| Payments and risk | Affirm, flags for Apple Pay and PayPal, Signifyd (fraud) | Wallets, financing, fraud review |
| Other | Monetate (personalization), Widen (images), Sierra (chat), OneTrust (consent), Yottaa (speed) | Know what each category does |
| Releases | Feature flags sent with the page | Trunk-based development |

Shopping features: delivery date by ZIP code, "see it in store", monthly financing beside the price, color variants
(each with a SKU), free design service, 3D room planner.

## 2. Observations to raise as questions (single samples, not proven faults)

- First byte about 1.1 s on the home and product pages.
- Product page largest image about 2.8 s (good is 2.5 s or less); layout shift very low (0.004).
- About 1.9 MB of scripts on the product page, with many third-party tags.
- Product and breadcrumb structured data present; no `canonical` link found on the product page.

Question to ask them: "The storefront uses Pages Router with server rendering. Are you planning a move to App Router,
and how do you cache product pages today?"

## 3. Questions to expect, with short answers

**How would you move this storefront from Pages Router to App Router?**
Page by page, since both routers run side by side. Start with low-risk, high-traffic content pages, move data fetching
into Server Components, replace `getServerSideProps` with cached `fetch` and revalidation, keep cart and checkout for
last, and release behind flags while comparing Core Web Vitals and conversion.

**How would you make the product page faster?**
Measure real users first. Cache or revalidate the product content and fetch only price, stock and delivery date per
request. Preload the main image at the right size, stream the slower parts, and delay or remove third-party scripts.

**What can be cached and what cannot?**
Product content and images: yes, at the CDN with revalidation on change. Price and stock: briefly, and always checked
again at checkout. Delivery date depends on the ZIP code: part of the cache key or fetched separately. Cart, account
and checkout: never publicly.

**How do you integrate Builder.io with Next.js?**
Register your React components with their editable inputs, fetch content by URL on the server, render it with the
Builder component, support preview, and revalidate when content is published. Keep a fallback if the CMS is down.

**How do you design product search with filters?**
Index one document per product with variant fields, keywords for facets and text fields for matching. Filters narrow
results, facet counts come from aggregations, and ranking boosts in-stock and popular items. Rebuild into a new index
and swap an alias, so there is no downtime.

**How do you stop a double charge?**
One idempotency key per checkout attempt, a unique constraint on it, and the verified payment webhook as the source of
truth. Skip webhook events already processed.

**Furniture is bulky and delivery is scheduled. What changes in the order model?**
Stock is per warehouse or showroom, the delivery date comes from stock location and ZIP code, one order can ship in
several deliveries, and returns and rescheduling need their own states.

## 4. Your stories to tell

- **S3 importer** (event-driven): cron finds a complete file set, SQS, worker, one write path through the APIs.
  Fill in your own part and the failure handling first (see [WORK-CONTEXT.txt](WORK-CONTEXT.txt)).
- **Multi-tenant admin** (Media Backstage): admin, media, playlist and client configuration pages.
- **Accessibility**: seven years of Oracle JET with JAWS, put in WCAG 2.1 AA words.
- **Delivery**: GitHub Actions to ECS with tests (PrepHub).

Do not claim Builder.io, Elasticsearch, Lambda or payment work you have not done. Say what you know and how you
would learn the rest.

## 5. Study order

1. Next.js: Pages vs App Router, rendering and caching.
2. Checkout and payments design.
3. Performance and Core Web Vitals.
4. Builder.io basics (a free account and one registered component).
5. Elasticsearch basics.
6. AWS serverless and event reliability.
