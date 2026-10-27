import { z } from "zod";

const emptyObject = z.object({}).default({});

/**
 * The four ways the demo can sell the last item. One endpoint, chosen by `strategy`, so the page can compare them:
 *  naive       reads, checks in code, then writes (the bug)
 *  atomic      one UPDATE that checks and changes the stock in the same statement
 *  row-lock    a transaction that locks the product row (SELECT ... FOR UPDATE), so other buyers wait
 *  optimistic  updates only if the product's version is still the one that was read; otherwise reads again
 */
export const EXAMPLE_STRATEGIES = ["naive", "atomic", "row-lock", "optimistic"] as const;
export const ExampleStrategySchema = z.enum(EXAMPLE_STRATEGIES);
export type ExampleStrategy = z.infer<typeof ExampleStrategySchema>;

// ---------------------------------------------------------------- place an order
export const PlaceExampleOrderRequestSchema = z.object({
  body: z
    .object({
      buyer: z.string().trim().min(1).max(40).describe("Who is buying, for example User 3"),
      strategy: ExampleStrategySchema.default("atomic").describe("How the server protects the stock"),
    })
    .strict(),
  params: emptyObject,
  query: emptyObject,
});
export type PlaceExampleOrderRequest = z.infer<typeof PlaceExampleOrderRequestSchema>;

export const ExampleOrderSchema = z.object({
  id: z.string().uuid(),
  buyer: z.string(),
  strategy: ExampleStrategySchema,
  createdAt: z.string().describe("ISO 8601"),
});
export type ExampleOrderResponse = z.infer<typeof ExampleOrderSchema>;
export const PlaceExampleOrderResponseSchema = z.object({ order: ExampleOrderSchema });
export type PlaceExampleOrderResponse = z.infer<typeof PlaceExampleOrderResponseSchema>;

// ---------------------------------------------------------------- state and reset
export const ExampleStateRequestSchema = z.object({ body: emptyObject, params: emptyObject, query: emptyObject });

export const ExampleStateResponseSchema = z.object({
  product: z.object({
    name: z.string(),
    strategy: ExampleStrategySchema.describe("The strategy saved with the last Set"),
    buyers: z.number().int().describe("How many buyers the page sends at once, saved with the last Set"),
    stock: z.number().int().describe("Units left, as the database says"),
    initialStock: z.number().int().describe("Units there were when the experiment started"),
    version: z.number().int(),
  }),
  orders: z.array(ExampleOrderSchema).describe("Every accepted order, oldest first"),
  oversold: z.boolean().describe("True when there are more orders than the item had units: the race bug"),
});
export type ExampleStateResponse = z.infer<typeof ExampleStateResponseSchema>;

export const ResetExampleRequestSchema = z.object({
  body: z
    .object({
      stock: z.number().int().min(1).max(10).default(1).describe("Units to put in stock"),
      strategy: ExampleStrategySchema.default("naive").describe("The strategy the demo should use (saved, so every screen shows the same setup)"),
      buyers: z.number().int().min(1).max(50).default(5).describe("How many buyers to send at once (saved)"),
    })
    .strict()
    .default({}),
  params: emptyObject,
  query: emptyObject,
});
export type ResetExampleRequest = z.infer<typeof ResetExampleRequestSchema>;
