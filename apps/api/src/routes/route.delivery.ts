import { Router } from "express";
import * as controller from "../controllers/controller.delivery.js";
import {
  GetDeliveryTagRequestSchema,
  ListDeliveryQuestionsRequestSchema,
  ListDeliveryTagsRequestSchema,
  SearchRequestSchema,
  GetDeliveryCategoryRequestSchema,
  GetDeliveryEntryRequestSchema,
  ListDeliveryCategoriesRequestSchema,
  ListDeliveryEntriesRequestSchema,
} from "../dtos/dto.delivery.js";
import { GetPublicSettingsRequestSchema } from "../dtos/dto.settings.js";
import { publicCache } from "../middlewares/middleware.cache-control.js";
import { optionalAuth } from "../middlewares/middleware.optional-auth.js";
import { validate } from "../middlewares/middleware.validate.js";

/** The public, read-only API (GET only). Anyone can call it; a login only widens what is shown. */
export const deliveryRouter = Router();

const base = "/api/v1/delivery";

deliveryRouter.use(base, optionalAuth, publicCache);

deliveryRouter.get(`${base}/categories`, validate(ListDeliveryCategoriesRequestSchema), controller.listCategories);
deliveryRouter.get(`${base}/categories/:category`, validate(GetDeliveryCategoryRequestSchema), controller.getCategory);
deliveryRouter.get(
  `${base}/categories/:category/sections/:section/entries`,
  validate(ListDeliveryEntriesRequestSchema),
  controller.listEntries,
);
deliveryRouter.get(
  `${base}/categories/:category/sections/:section/entries/:entry`,
  validate(GetDeliveryEntryRequestSchema),
  controller.getEntry,
);

deliveryRouter.get(`${base}/questions`, validate(ListDeliveryQuestionsRequestSchema), controller.listQuestions);
deliveryRouter.get(`${base}/tags`, validate(ListDeliveryTagsRequestSchema), controller.listTags);
deliveryRouter.get(`${base}/tags/:tag`, validate(GetDeliveryTagRequestSchema), controller.getTag);
deliveryRouter.get(`${base}/search`, validate(SearchRequestSchema), controller.search);
deliveryRouter.get(`${base}/settings`, validate(GetPublicSettingsRequestSchema), controller.getSettings);
