# Stripe payment example: a small shop

Choose an address and items, place an order, pay, and refund. Orders are saved in Postgres
(schema `stripe_demo`). Test mode only. No login, so it listens on 127.0.0.1 only.

| Page | What you do |
|---|---|
| `/` | add or choose an address, choose items, place the order, pay |
| `/orders.html` | see all orders, their status and amount, refund a paid one |

## Order status (only the webhook confirms money)

```mermaid
stateDiagram-v2
    [*] --> PENDING: order placed
    PENDING --> PAID: payment_intent.succeeded
    PENDING --> FAILED: payment_intent.payment_failed
    FAILED --> PAID: payment_intent.succeeded
    PAID --> REFUND_PENDING: Refund button
    REFUND_PENDING --> REFUNDED: refund webhook
    REFUND_PENDING --> PAID: refund failed
```

Without `stripe listen` running, a paid order stays `PENDING`.

## What you need

1. A Stripe account (test mode or a sandbox).
2. The publishable key (`pk_test_...`) and secret key (`sk_test_...`).
3. For the webhook: the Stripe CLI, which gives a signing secret (`whsec_...`).

## Complete flow

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant A as Our API
    participant S as Stripe

    U->>B: Choose address and items, Place order
    B->>A: POST /api/orders
    A->>A: Calculate amount, save order PENDING
    A->>S: Create PaymentIntent (secret key, amount)
    S-->>A: PaymentIntent with client_secret
    A-->>B: clientSecret + publishableKey
    B->>S: Load the card fields
    S-->>B: Payment Element
    U->>B: Type card details, click Pay
    B->>S: confirmPayment (card details go only to Stripe)
    opt Bank asks for 3D Secure
        S-->>B: Show the confirmation step
        U->>S: Confirm
    end
    par Tell our server
        S->>A: POST /webhook (payment_intent.succeeded)
        A->>A: Check signature, mark order PAID
        A-->>S: 200 OK
    and Send the user back
        S-->>B: Redirect to return_url (redirect_status)
        B->>U: Show "Payment succeeded"
    end
```

The webhook and the redirect are independent: either one can arrive first.
A declined card does not redirect: `confirmPayment` returns an error and the page shows it.

## Refund flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Our API
    participant S as Stripe

    B->>A: POST /api/orders/:id/refund
    A->>A: PAID to REFUND_PENDING (only once)
    A->>S: Create refund
    S-->>A: Refund accepted
    A-->>B: Refund requested
    S->>A: POST /webhook (refund event)
    A->>A: Mark order REFUNDED
```

## Run

```bash
yarn install
```
```bash
yarn db:setup
```

Paste your keys into `.env` (not `.env.example`).

```bash
yarn start
```

While changing code, use `yarn dev` instead: it restarts the server when `server.js` is saved.
After changing `.env`, stop it and start it again. After changing a page, refresh the browser.

Open http://localhost:5007.

## Webhook (second terminal)

If the Stripe CLI is not installed: `brew install stripe/stripe-cli/stripe`.

```bash
stripe login
```
```bash
stripe listen --forward-to localhost:5007/webhook
```

Put the printed `whsec_...` into `.env` (`STRIPE_WEBHOOK_SECRET`) and restart the server. Without this, payments still work,
but the page says "WAITING FOR WEBHOOK".

## Test cards (any future date, any CVC)

| Card number | Result |
|---|---|
| 4242 4242 4242 4242 | succeeds |
| 4000 0000 0000 9995 | declined: insufficient funds |
| 4000 0025 0000 3155 | asks for 3D Secure confirmation |

## Remember

- The server decides the amount, never the browser.
- The secret key stays on the server.
- Fulfil the order on the **webhook**, not on the browser's return: the user may close the tab.
- Left out to keep it simple: login, partial refunds, stock, cleaning up unpaid orders.
