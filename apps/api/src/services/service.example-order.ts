import type { ExampleStateResponse, PlaceExampleOrderRequest, PlaceExampleOrderResponse, ResetExampleRequest } from "../dtos/dto.example-order.js";
import { AppError } from "../errors/error.app.js";
import { toExampleOrderResponse, toExampleStateResponse } from "../mappers/mapper.example-order.js";
import * as exampleOrderRepo from "../repos/repo.example-order.js";

/** Places an order with the chosen strategy. "Sold out" and "busy" are normal answers (409), not crashes. */
export const placeOrder = async (input: PlaceExampleOrderRequest): Promise<PlaceExampleOrderResponse> => {
  const result = await exampleOrderRepo.placeOrder(input.body.strategy, input.body.buyer);
  if (result.kind === "sold-out") throw new AppError(409, "SOLD_OUT", "Sold out: someone else bought the last one");
  if (result.kind === "busy") throw new AppError(409, "TRY_AGAIN", "Too many buyers at the same moment, please try again");
  return { order: toExampleOrderResponse(result.order) };
};

export const getState = async (): Promise<ExampleStateResponse> => {
  const { product, orders } = await exampleOrderRepo.state();
  return toExampleStateResponse(product, orders);
};

export const reset = async (setup: ResetExampleRequest["body"]): Promise<ExampleStateResponse> => {
  const product = await exampleOrderRepo.reset(setup);
  return toExampleStateResponse(product, []);
};
