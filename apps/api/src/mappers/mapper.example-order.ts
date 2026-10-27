import type { ExampleOrder, ExampleProduct } from "@prisma/client";
import type { ExampleOrderResponse, ExampleStateResponse, ExampleStrategy } from "../dtos/dto.example-order.js";

export const toExampleOrderResponse = (order: ExampleOrder): ExampleOrderResponse => ({
  id: order.id,
  buyer: order.buyer,
  strategy: order.strategy as ExampleStrategy, // only this API writes the column, with a value from the enum
  createdAt: order.createdAt.toISOString(),
});

export const toExampleStateResponse = (product: ExampleProduct, orders: ExampleOrder[]): ExampleStateResponse => ({
  product: { name: product.name, strategy: product.strategy as ExampleStrategy, buyers: product.buyers, stock: product.stock, initialStock: product.initialStock, version: product.version },
  orders: orders.map(toExampleOrderResponse),
  oversold: orders.length > product.initialStock,
});
